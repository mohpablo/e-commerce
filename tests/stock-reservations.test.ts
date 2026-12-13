import assert from "node:assert/strict";
import { randomInt, randomUUID } from "node:crypto";
import { createRequire, Module, registerHooks } from "node:module";
import { after, before, describe, test } from "node:test";
import { pathToFileURL } from "node:url";
import { openTestDatabase } from "./database";
import { calculateCheckoutPricing, getCheckoutPricingFingerprint } from "../helpers/checkoutPricing";
import type { PaymobTransactionObject } from "../types/payment.type";

const load = createRequire(import.meta.url);
function replaceModule(path: string, exports: unknown) {
  const id = load.resolve(path);
  const previous = load.cache[id];
  assert.equal(previous, undefined, `Test dependency already loaded: ${path}`);
  const replacement = new Module(id);
  replacement.filename = id;
  replacement.exports = exports;
  replacement.loaded = true;
  load.cache[id] = replacement;
  after(() => { delete load.cache[id]; });
}

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl && process.env.TEST_REQUIRE_DATABASE === "1") {
  throw new Error("TEST_DATABASE_URL is required when TEST_REQUIRE_DATABASE=1.");
}
const connection = testUrl ? openTestDatabase(testUrl, "fixtures") : undefined;
const db = connection?.client;

// Use real repositories with a plain PostgreSQL adapter; never load the app's Neon client.
// With no DB, an unexpected database call fails instead of hitting an external service.
replaceModule("../lib/prisma", { prisma: db });
let currentUser: { role: "USER" | "ADMIN" } | null = null;
replaceModule("../lib/session", { getCurrentUser: async () => currentUser });

// Next normally aliases this marker to its empty server entry. Mirror that in this Node process.
const emptyServerMarker = pathToFileURL(load.resolve("next/dist/compiled/server-only/empty.js")).href;
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    return specifier === "server-only"
      ? { url: emptyServerMarker, shortCircuit: true }
      : nextResolve(specifier, context);
  },
});

const signingKey = "fixture-signing-key";
const env = {
  PAYMOB_BASE_URL: "https://payments.example.invalid",
  PAYMOB_SECRET_KEY: "fixture-provider-secret",
  PAYMOB_HMAC_SECRET: signingKey,
  PAYMOB_INTEGRATION_ID: "3",
  BETTER_AUTH_SECRET: "fixture-checkout-secret",
  NEXT_PUBLIC_APP_URL: "https://shop.example.invalid",
};
const oldEnv = new Map(Object.keys(env).map((key) => [key, process.env[key]]));
Object.assign(process.env, env);
after(async () => {
  hooks.deregister();
  for (const [key, value] of oldEnv) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  await db?.$disconnect();
});

const { POST }: typeof import("../app/api/webhooks/paymob/route") = load("../app/api/webhooks/paymob/route");
const { checkout }: typeof import("../services/checkout/checkout.service") = load("../services/checkout/checkout.service");
const { handlePaymobWebhook }: typeof import("../services/order/order.service") = load("../services/order/order.service");
const { orderRepository }: typeof import("../repositories/order.repository") = load("../repositories/order.repository");
const { authorizeAdmin }: typeof import("../lib/admin") = load("../lib/admin");
const cart: typeof import("../services/cart/cart.service") = load("../services/cart/cart.service");
const productService: typeof import("../services/product/product.service") = load("../services/product/product.service");
const categoryService: typeof import("../services/category/category.service") = load("../services/category/category.service");
const orders: typeof import("../services/order/order.service") = load("../services/order/order.service");
const payments: typeof import("../services/payment/payment.service") = load("../services/payment/payment.service");
const customers: typeof import("../services/user/user.service") = load("../services/user/user.service");
const { GET: runCron }: typeof import("../app/api/cron/release-reservations/route") = load("../app/api/cron/release-reservations/route");
const { updateProductAction }: typeof import("../app/actions/product.action") = load("../app/actions/product.action");

const transaction: PaymobTransactionObject = {
  id: 71, pending: false, amount_cents: 10800, success: true, is_auth: false,
  is_capture: true, is_standalone_payment: false, is_voided: false, is_refunded: false,
  is_3d_secure: false, integration_id: 3, has_parent_transaction: false, order: { id: 81 },
  created_at: "2026-01-01T00:00:00Z", currency: "EGP", error_occured: false, owner: 1,
  source_data: { type: "card", pan: "1234", sub_type: "Visa" },
};
// Fixed HMAC for the fixture above, independently calculated in Paymob's field order.
const signature = "a88a1cdd6aae9e9cc32c1672075ca4ce06c7918ff1ac01dd4de4414ffbcdf9ec85fe2be0543a13c7d651d31a48d3998a36140188c37c9d4580482f3cc23127a6";

function webhook(body: PaymobTransactionObject, hmac: string) {
  return POST(new Request(`https://shop.example.invalid/api/webhooks/paymob?hmac=${hmac}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ obj: body }),
  }));
}

test("webhook accepts a signed pending payment and rejects bad signatures", async () => {
  for (const response of [
    await webhook(transaction, "0".repeat(128)),
    await webhook({ ...transaction, amount_cents: 10801 }, signature),
  ]) {
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: "Invalid HMAC signature" });
  }
  const pendingSignature = "edab7919e047d99dde530a00416cb930e972fc5784e90e8c94d89261a9a8807560d66cb51d83e9781056bd4553072cee8d20ea50ad8bd9fa17e33580c95eb6ef";
  const pending = await webhook({ ...transaction, pending: true }, pendingSignature);
  assert.equal(pending.status, 202);
  assert.deepEqual(await pending.json(), { status: "Payment pending" });
});

test("product admin action denies guests and shoppers before accessing product data", async () => {
  try {
    for (const [user, message] of [
      [null, "Please log in."],
      [{ role: "USER" } as const, "You are not authorized to perform this action."],
    ] as const) {
      currentUser = user;
      const state = await updateProductAction({}, new FormData());
      assert.equal(state.success, false);
      assert.deepEqual(state.errors?.auth, [message]);
    }
    currentUser = { role: "ADMIN" };
    assert.equal((await authorizeAdmin()).authorized, true);
  } finally {
    currentUser = null;
  }
});

test("reservation cleanup route rejects missing or incorrect authorization", async (t) => {
  const previous = process.env.CRON_SECRET;
  process.env.CRON_SECRET = "fixture-cron-secret";
  t.after(() => {
    if (previous === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = previous;
  });
  const url = "https://shop.example.invalid/api/cron/release-reservations";
  assert.equal((await runCron(new Request(url))).status, 401);
  assert.equal((await runCron(new Request(url, { headers: { authorization: "Bearer wrong" } }))).status, 401);
});

describe("PostgreSQL checkout, inventory and payments", {
  skip: !db && "Set TEST_DATABASE_URL to a dedicated test schema or disposable local database.",
}, () => {
  const prisma = db!; // This suite and its hooks are skipped when the database is unavailable.

  before(async () => {
    const [info] = await prisma.$queryRaw<Array<{ name: string; schema: string | null; searchPath: string[] }>>`
      SELECT current_database() AS name, current_schema()::text AS schema,
             current_schemas(false)::text[] AS "searchPath"
    `;
    assert.equal(info?.name, connection?.database);
    assert.equal(info?.schema, connection?.schema, "Apply migrations to the test schema first");
    assert.deepEqual(info?.searchPath, [connection?.schema], "The app schema must not be on the fixture search path");
  });

  async function fixture(run: (data: Awaited<ReturnType<typeof createFixture>>) => Promise<void>) {
    const key = randomUUID();
    const userIds = [`test-${key}-one`, `test-${key}-two`];
    const providerId = randomInt(1_000_000, 1_000_000_000);
    const paymentId = randomInt(1_000_000, 1_000_000_000);
    try {
      await run(await createFixture(key, userIds, providerId, paymentId));
    } finally {
      await prisma.$transaction([
        prisma.payment.deleteMany({ where: { paymobTransactionId: String(paymentId), paymobOrderId: String(providerId) } }),
        prisma.order.deleteMany({ where: { userId: { in: userIds } } }),
        prisma.user.deleteMany({ where: { id: { in: userIds } } }),
        prisma.product.deleteMany({ where: { slug: `test-product-${key}` } }),
        prisma.category.deleteMany({ where: { slug: `test-category-${key}` } }),
      ]);
    }
  }

  async function createFixture(key: string, userIds: string[], providerId: number, paymentId: number) {
    const category = await prisma.category.create({
      data: { name: "Fixture category", slug: `test-category-${key}` },
    });
    const product = await prisma.product.create({
      data: { name: "Fixture product", slug: `test-product-${key}`, price: 100, stock: 1, categoryId: category.id },
    });
    const shoppers = await Promise.all(userIds.map(async (id) => {
      const user = await prisma.user.create({
        data: { id, email: `${id}@example.invalid`, name: "Fixture shopper",
          cart: { create: { items: { create: { productId: product.id, quantity: 1 } } } } },
        include: { cart: { include: { items: true } } },
      });
      const item = user.cart?.items[0];
      assert.ok(item);
      const pricing = calculateCheckoutPricing([{
        id: item.id, quantity: 1, lineTotal: 100,
        product: { ...product, price: 100, image: null },
      }]);
      const lines = [{ cartItemId: item.id, productId: product.id, quantity: 1, unitPriceInCents: 10000 }];
      const input = {
        userId: user.id, subtotal: 100, total: pricing.totalInCents / 100,
        shippingName: user.name, shippingEmail: user.email,
        shippingPhone: "01012345678", shippingAddress: "Fixture street", shippingCity: "Cairo",
        items: { create: [{ productId: product.id, productName: product.name, unitPrice: 100,
          quantity: 1, subtotal: 100, checkoutCartItemId: item.id, checkoutQuantity: 1 }] },
      };
      return { user, item, pricing, lines, input };
    }));
    return { product, first: shoppers[0], second: shoppers[1], providerId, paymentId };
  }

  type Shopper = Awaited<ReturnType<typeof createFixture>>["first"];
  const deadline = () => new Date(Date.now() + 60_000);
  function reserve(shopper: Shopper) {
    return orderRepository.beginCheckout(shopper.input, shopper.lines, randomUUID(), "fixture", deadline());
  }

  test("two shoppers cannot both reserve the final unit", async () => {
    await fixture(async ({ product, first, second }) => {
      const results = await Promise.all([reserve(first), reserve(second)]);
      assert.equal(results.filter((row) => row?.createIntention).length, 1);
      assert.equal(results.filter((row) => row === null).length, 1);
      const orders = await prisma.order.findMany({
        where: { userId: { in: [first.user.id, second.user.id] } },
      });
      assert.equal(orders.length, 1);
      assert.equal(orders[0].reservationState, "HELD");
      assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 0);
    });
  });

  test("parallel submissions with one request key create one order and one Paymob intention", async (t) => {
    await fixture(async ({ product, first, providerId }) => {
      const fetchMock = t.mock.method(globalThis, "fetch", async (url: unknown) => {
        assert.equal(String(url), `${env.PAYMOB_BASE_URL}/v1/intention/`);
        return Response.json({ client_secret: "fixture-client-secret", intention_order_id: providerId });
      });
      const requestKey = randomUUID();
      const submit = () => checkout(
        { city: "Cairo", address: "Fixture street", phone: "01012345678" },
        first.user, getCheckoutPricingFingerprint(first.pricing), requestKey,
      );
      const results = await Promise.all([submit(), submit()]);
      const destination = { success: true, data: { kind: "paymob", clientSecret: "fixture-client-secret" } };
      assert.ok(results.some((result) => result.success && result.data?.kind === "paymob"));
      assert.deepEqual(await submit(), destination);
      assert.equal(fetchMock.mock.callCount(), 1);
      assert.equal(await prisma.order.count({ where: { userId: first.user.id } }), 1);
      assert.equal(await prisma.checkoutAttempt.count({ where: { userId: first.user.id, requestKey } }), 1);
      assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 0);
    });
  });

  test("replayed payment settles once and removes only the purchased cart quantity", async () => {
    await fixture(async ({ product, first, providerId, paymentId }) => {
      const attempt = await reserve(first);
      assert.ok(attempt);
      const orderId = attempt.order.id;
      assert.equal((await orderRepository.bindPaymobOrder(orderId, String(providerId), deadline())).count, 1);
      // Model a cart line that grew after the original checkout snapshot.
      await prisma.cartItem.update({ where: { id: first.item.id }, data: { quantity: 2 } });
      const paid = { ...transaction, id: paymentId, order: { id: providerId }, amount_cents: first.pricing.totalInCents };
      const results = await Promise.all([handlePaymobWebhook(paid), handlePaymobWebhook(paid)]);
      assert.deepEqual(results.map((result) => result.body.status).sort(), ["Already processed", "success"]);
      const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: { payments: true } });
      assert.equal(order.status, "PROCESSING");
      assert.equal(order.reservationState, "CONSUMED");
      assert.equal(order.payments.length, 1);
      assert.equal(order.payments[0].reviewReason, null);
      assert.equal((await prisma.cartItem.findUniqueOrThrow({ where: { id: first.item.id } })).quantity, 1);
      assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 0);
    });
  });

  test("payment after expiry is recorded for review without reopening the order", async () => {
    await fixture(async ({ product, first, providerId, paymentId }) => {
      const attempt = await reserve(first);
      assert.ok(attempt);
      const orderId = attempt.order.id;
      const expires = new Date(Date.now() + 60_000);
      assert.equal((await orderRepository.bindPaymobOrder(orderId, String(providerId), expires)).count, 1);
      const now = new Date(expires.getTime() + 1);
      assert.equal((await orderRepository.releaseExpiredReservations([product.id], now)).released, 1);
      assert.equal((await orderRepository.releaseExpiredReservations([product.id], now)).released, 0);
      const result = await handlePaymobWebhook({
        ...transaction, id: paymentId, order: { id: providerId }, amount_cents: first.pricing.totalInCents,
      });
      assert.deepEqual(result, { body: { status: "Payment recorded for manual review" }, status: 200 });
      const order = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: { payments: true } });
      assert.equal(order.status, "CANCELLED");
      assert.equal(order.reservationState, "RELEASED");
      assert.equal(order.payments.length, 1);
      assert.equal(order.payments[0].reviewReason, "EXPIRED_RESERVATION");
      assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 1);
      assert.equal((await prisma.cartItem.findUniqueOrThrow({ where: { id: first.item.id } })).quantity, 1);
    });
  });

  test("only the shopper who owns an order can read its checkout result", async () => {
    await fixture(async ({ first, second }) => {
      const attempt = await reserve(first);
      assert.ok(attempt);
      assert.equal(await orderRepository.findResultForUser(second.user.id, attempt.order.id), null);
      assert.equal((await orderRepository.findResultForUser(first.user.id, attempt.order.id))?.id, attempt.order.id);
    });
  });

  test("cart writes respect item ownership and cap additions at available stock", async () => {
    await fixture(async ({ first, second, product }) => {
      assert.deepEqual(await cart.addToCart(first.user.id, { productId: product.id, quantity: 5 }),
        { success: true, data: { quantity: 1, capped: true } });
      assert.equal((await cart.updateCartItemQuantity(second.user.id, { cartItemId: first.item.id, quantity: 2 })).success, false);
      assert.equal((await cart.removeCartItem(second.user.id, { cartItemId: first.item.id })).success, false);
      assert.equal(await cart.getCartCount(first.user.id), 1);
      assert.equal((await cart.removeCartItem(first.user.id, { cartItemId: first.item.id })).success, true);
      assert.equal(await cart.getCartCount(first.user.id), 0);
    });
  });

  test("catalog search and product details hide archived inventory", async () => {
    await fixture(async ({ product }) => {
      const category = await prisma.category.findUniqueOrThrow({ where: { id: product.categoryId } });
      const query = { page: 1, category: category.slug, q: "Fixt", sort: "price-asc" };
      assert.deepEqual((await productService.getProductsPage(query)).items.map(({ id }) => id), [product.id]);
      assert.equal((await productService.getProductBySlug(product.slug))?.id, product.id);
      assert.equal((await productService.setProductArchived({ productId: product.id, archived: true })).success, true);
      assert.equal(await productService.getProductBySlug(product.slug), null);
      assert.deepEqual((await productService.getProductsPage(query)).items, []);
    });
  });

  test("inventory edits detect a stale stock version after another shopper reserves stock", async () => {
    await fixture(async ({ product, first }) => {
      assert.ok(await reserve(first));
      const state = await productService.updateProduct(product.id, {
        name: product.name, slug: product.slug, description: "", categoryId: product.categoryId,
        price: "100", stock: "1", stockVersion: String(product.stockVersion),
      });
      assert.equal(state.success, false);
      if (!state.success) assert.match(state.errors._form[0], /stock changed/i);
      assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 0);
    });
  });

  test("category management protects a category with archived products", async (t) => {
    currentUser = { role: "ADMIN" };
    t.after(() => { currentUser = null; });
    await fixture(async ({ product }) => {
      assert.equal((await productService.setProductArchived({ productId: product.id, archived: true })).success, true);
      const result = await categoryService.deleteAdminCategory(product.categoryId);
      assert.equal(result.success, false);
      assert.ok(await prisma.category.findUnique({ where: { id: product.categoryId } }));
      assert.equal((await categoryService.saveAdminCategory(product.categoryId, {
        name: "Updated category", slug: `test-category-${product.slug.slice("test-product-".length)}`, description: "",
      })).success, true);
      assert.equal((await prisma.category.findUniqueOrThrow({ where: { id: product.categoryId } })).name, "Updated category");
    });
  });

  test("admin can update shipping and cancel a held order, restoring stock once", async (t) => {
    currentUser = { role: "ADMIN" };
    t.after(() => { currentUser = null; });
    await fixture(async ({ first, product }) => {
      const attempt = await reserve(first);
      assert.ok(attempt);
      const { id, updatedAt } = attempt.order;
      assert.equal((await orders.advanceAdminOrder(id, "PENDING", "SHIPPED", updatedAt.toISOString())).success, false);
      assert.equal((await orders.updateAdminOrderShipping({
        id, status: "PENDING", updatedAt: updatedAt.toISOString(), name: first.user.name,
        email: first.user.email, phone: "01012345678", address: "New fixture address", city: "Cairo",
      })).success, true);
      const updated = await prisma.order.findUniqueOrThrow({ where: { id } });
      assert.equal(updated.shippingAddress, "New fixture address");
      assert.equal((await orders.advanceAdminOrder(id, "PENDING", "CANCELLED", updated.updatedAt.toISOString())).success, true);
      assert.equal((await orders.advanceAdminOrder(id, "PENDING", "CANCELLED", updated.updatedAt.toISOString())).success, false);
      assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).stock, 1);
    });
  });

  test("payment review is visible to admins and excluded from customer spend", async (t) => {
    currentUser = { role: "ADMIN" };
    t.after(() => { currentUser = null; });
    await fixture(async ({ first, providerId, paymentId }) => {
      const attempt = await reserve(first);
      assert.ok(attempt);
      const orderId = attempt.order.id;
      await orderRepository.bindPaymobOrder(orderId, String(providerId), deadline());
      await handlePaymobWebhook({ ...transaction, id: paymentId, order: { id: providerId }, amount_cents: 1 });
      const review = await payments.getAdminPayments({ page: 1, sort: "newest", q: "", status: "",
        orderId, review: true });
      assert.deepEqual(review.items.map((item) => item.reviewReason), ["AMOUNT_OR_CURRENCY_MISMATCH"]);
      const list = await customers.getAdminCustomers({ page: 1, sort: "newest", q: first.user.email, status: "" });
      assert.equal(list.items[0]?.id, first.user.id);
      assert.deepEqual(list.items[0]?.spending, []);
    });
  });

});
