import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PaymentStatusPanel } from "../components/payment/paymentStatusPanel";
import { TransactionDetailsPanel } from "../components/payment/transactionDetailsPanel";
import { EmptyOrdersState } from "../components/orders/emptyOrdersState";
import { parseInventoryQuery, inventoryHref } from "../components/admin/products/inventoryQuery";
import { parsePaymentsQuery, paymentsHref } from "../components/admin/payments/paymentsQuery";
import { calculateCheckoutPricing, getCheckoutPricingFingerprint } from "../helpers/checkoutPricing";
import { checkoutSchema } from "../services/checkout/checkout.validation";
import { updateCartItemSchema } from "../services/cart/cart.validation";

test("checkout rounds tax in minor units and detects a changed quantity", () => {
  const line = { id: "cart-row", quantity: 3, lineTotal: 59.97, product: {
    id: "product", name: "Sample", slug: "sample", price: 19.99,
    stock: 6, description: null, image: null,
  } };
  const pricing = calculateCheckoutPricing([line]);
  assert.equal(pricing.subtotalInCents, 5997);
  assert.equal(pricing.taxInCents, 480);
  assert.equal(pricing.totalInCents, 6477);
  assert.notEqual(getCheckoutPricingFingerprint(pricing),
    getCheckoutPricingFingerprint(calculateCheckoutPricing([{ ...line, quantity: 2 }])));
});

test("checkout normalizes a delivery phone and cart rejects non-whole quantities", () => {
  assert.deepEqual(checkoutSchema.parse({ phone: "010-1234-5678", address: "  10 Main St  ", city: " Cairo " }),
    { phone: "01012345678", address: "10 Main St", city: "Cairo" });
  for (const quantity of ["0", "100", "1.5"]) {
    assert.equal(updateCartItemSchema.safeParse({ cartItemId: "row", quantity }).success, false);
  }
});

test("inventory pagination preserves filters and falls back for invalid URL inputs", () => {
  const inventory = parseInventoryQuery({ q: " earbuds ", page: "2", stock: "low", status: "archived", sort: "price-asc" });
  assert.deepEqual(parseInventoryQuery(Object.fromEntries(new URL(inventoryHref(inventory), "https://shop.example.invalid").searchParams)), inventory);
  assert.deepEqual(parseInventoryQuery({ page: "999999999999", status: "missing", sort: "missing" }),
    parseInventoryQuery({}));
});

test("payment review links preserve the review and order filters", () => {
  const params = { page: "2", review: "1", orderId: "order / 5", status: "SUCCESS" };
  const query = parsePaymentsQuery(params);
  const link = new URL(paymentsHref(query), "https://shop.example.invalid");
  assert.equal(link.pathname, "/admin/payments");
  assert.deepEqual(Object.fromEntries(link.searchParams), params);
});

test("failed and pending payment states render different next steps", () => {
  const props = { formattedAmount: null, orderId: "order-17", transactionId: "Unavailable" };
  const failed = renderToStaticMarkup(<><PaymentStatusPanel status="failed" /><TransactionDetailsPanel {...props} status="failed" /></>);
  const pending = renderToStaticMarkup(<><PaymentStatusPanel status="pending" /><TransactionDetailsPanel {...props} status="pending" /></>);
  assert.match(failed, /Payment Failed/);
  assert.match(failed, /href="\/checkout"/);
  assert.match(pending, /Payment Processing/);
  assert.match(pending, /href="\/orders"/);
  assert.doesNotMatch(pending, /Try again/);
});

test("empty order history offers a link back to the catalog", () => {
  const html = renderToStaticMarkup(<EmptyOrdersState />);
  assert.match(html, /No orders yet/);
  assert.match(html, /href="\/products"/);
});
