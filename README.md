# Store — E-commerce Portfolio

A storefront and admin dashboard built with Next.js, TypeScript, PostgreSQL, and Prisma. Shoppers can browse products, keep a cart across sessions, and pay in EGP through hosted Paymob checkout. Admins manage inventory, orders, and payments that need review.

**[Open the live storefront](https://e-commerce-seven-ashen-54.vercel.app/)** · [Run locally](#run-locally) · [Run checks](#run-checks) · [Deploy](#deployment)

## Reviewer walkthrough

1. **Browse:** Open the [catalog](https://e-commerce-seven-ashen-54.vercel.app/products), search for a product, try a sort option, and open a product detail page. No account is needed to browse.
2. **Shop:** In a test environment, sign in with email or Google, add a product to your cart, and submit delivery details. Use Paymob test credentials to try checkout, then check the payment result and order history.
3. **Operate:** With a local admin account, open `/admin` to edit inventory and product images, update an order’s fulfillment status, or inspect **Payments → Needs review**.

## Engineering highlights

| Decision | Where to start |
| --- | --- |
| **Price on the server.** Checkout totals are calculated in minor currency units. If the cart or price changes, the shopper has to review the new total. Each order item stores the product name and unit price at checkout. | [Pricing helper](helpers/checkoutPricing.ts), [checkout service](services/checkout/checkout.service.ts) |
| **Reserve stock in a transaction.** Checkout rechecks the cart and decrements stock only when the expected price and quantity are available. Retrying the same checkout can reuse its order and payment session. | [Order repository](repositories/order.repository.ts), [concurrency tests](tests/stock-reservations.test.ts) |
| **Confirm payment through a signed webhook.** The handler verifies the HMAC and checks the provider order ID, amount, and currency. Settlement consumes the reservation and updates the order and payment in one transaction. Successful payments that can’t safely settle an order go to admin review. The return page reads the signed-in shopper’s order from the database. | [Webhook route](app/api/webhooks/paymob/route.ts), [order service](services/order/order.service.ts), [payment review](#payment-review) |

Pages and Server Actions live in [`app/`](app/), business rules and Zod schemas in [`services/`](services/), and database queries and transactions in [`repositories/`](repositories/). Shared and feature UI live in [`components/`](components/). The [Prisma schema and migrations](prisma/) define the database.

## Run locally

Use **Node.js 24**, npm, and a disposable Neon Postgres database.

```bash
npm ci
cp .env.example .env
```

Fill in [`.env.example`](.env.example)’s settings in your local `.env` before running Prisma. Keep credentials out of Git. Begin with the database and session settings; configure external providers for the features you want to use.

| Feature | Environment variables |
| --- | --- |
| Database | `DATABASE_URL`: Neon Postgres connection string for the app. `DIRECT_URL`: optional direct connection for Prisma CLI commands; it takes precedence when set. Both should point to the same intended database. |
| Sessions | `BETTER_AUTH_SECRET`: a fresh secret. `BETTER_AUTH_URL`: the app origin, such as `http://localhost:3000`. |
| Google sign-in | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. |
| Paymob checkout | `PAYMOB_BASE_URL`, `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, `PAYMOB_INTEGRATION_ID`, `PAYMOB_HMAC_SECRET`, and `NEXT_PUBLIC_APP_URL`. Use test credentials and a publicly reachable HTTPS origin for callback testing. The app sends Paymob requests to `/v1/intention/` on the configured base URL and receives notifications at `/api/webhooks/paymob`. |
| Product images | `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `NEON_STORAGE_BUCKET`. Configure these for uploads, demo images, or browsing existing stored images. Update the image host in [`next.config.ts`](next.config.ts) for your storage endpoint. |
| Scheduled cleanup | `CRON_SECRET`: authenticates reservation cleanup requests. |
| Optional seed | `ADMIN_EMAIL`, `ADMIN_PASSWORD`: credentials for the demo admin. |

```bash
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run dev
```

Open `http://localhost:3000`. The catalog starts empty. To add products without seeding, sign up, have the database owner grant that account the `ADMIN` role, then sign in again and open `/admin`.

### Optional demo data

**Use a disposable private database and storage bucket.** The seed replaces commerce data, deletes stored product images referenced by that database, and provisions a demo admin. It requires both admin variables before deleting anything, leaves an existing admin unchanged, and stops if the email belongs to an existing shopper. Provision a separate admin for any shared deployment.

```bash
npx prisma db seed --config prisma7.config.ts
```

## Run checks

After installing dependencies and generating the Prisma client:

```bash
npm run lint
npx next typegen
npx tsc --noEmit
node tests/run.mjs
```

`node tests/run.mjs` runs the test files for auth, media signing, storefront logic and rendering, and checkout, stock, and payments. `npm run test:stock` runs only the stock test file.

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:f2ec81d17981f641018ee0c5a9caa53290298c406aa608d83456b367e474ef5a -->

Without `TEST_DATABASE_URL`, the PostgreSQL fixture tests are skipped. The test runner does not build, seed, or apply migrations.

### Run the PostgreSQL fixture tests

Use a disposable PostgreSQL database with a dedicated schema such as `portfolio_test_cv`. The tests require a direct connection, create and clean up synthetic rows, and verify the database, schema, and search path before writing. A local database named `ecommerce_reservations_test` on `127.0.0.1` also works with the `public` schema. Keep fixture connections separate from the app's own schema.

For the dedicated schema option, enter the direct URL in Bash with `schema=portfolio_test_cv` as the last query parameter. For example: `postgresql://USER:PASSWORD@HOST/DB_NAME?sslmode=require&schema=portfolio_test_cv`. Apply the checked-in migrations to the test schema before the first run and whenever new migrations are added:

```bash
read -r -s -p 'Direct URL for the disposable test schema: ' TEST_DATABASE_URL
printf '\n'
export TEST_DATABASE_URL

if [[ "$TEST_DATABASE_URL" == *'?schema=portfolio_test_cv' || "$TEST_DATABASE_URL" == *'&schema=portfolio_test_cv' ]]; then
  DIRECT_URL="$TEST_DATABASE_URL" npx prisma migrate deploy --config prisma7.config.ts &&
    TEST_REQUIRE_DATABASE=1 node tests/run.mjs
else
  printf 'Stop: put schema=portfolio_test_cv at the end of the test URL.\n' >&2
fi
```

If the test database already has the current migrations, run `TEST_REQUIRE_DATABASE=1 node tests/run.mjs` with the fixture URL still exported.

### Check existing development data in read-only mode

Set `TEST_READONLY_DATABASE_URL` to a direct URL for your existing development schema (usually `public`), preferably with a read-only database user. This optional check uses a read-only transaction to look for negative stock and multiple active reservations for the same shopper.

```bash
read -r -s -p 'Direct URL for the development schema: ' TEST_READONLY_DATABASE_URL
printf '\n'
export TEST_READONLY_DATABASE_URL
node --import tsx --test tests/dev-database.test.ts
```

Unset `TEST_DATABASE_URL` and `TEST_READONLY_DATABASE_URL` when finished if you want subsequent runs to skip database checks. The tests simulate Paymob responses and render selected React views; they do not exercise real provider transactions or browser journeys.

## Deployment

1. Configure the production app origin, provider credentials, and storage hostname. On Vercel, set `CRON_SECRET` for the cleanup schedule in [`vercel.json`](vercel.json).
2. Apply migrations to the intended database as a separate release step: `npx prisma migrate deploy --config prisma7.config.ts`. For an existing database, follow the [migration checklist](#sync-an-existing-database) below before deploying.
3. Use `npm run build` as the build command. It generates the Prisma client and compiles Next.js without applying migrations. Update any deployment that previously relied on the build to run migrations. On a self-hosted Node deployment, start the built app with `npm start`.

<!-- /coderabbit-ai-generated:v1 -->




### Sync an existing database

These steps apply the checked-in migrations for stock reservations, checkout attempts, and payment review. Run them from the project folder with Node.js 24, npm, and PostgreSQL's `psql` client installed.

1. Back up the database. Pause checkout during the migration and until the updated app is deployed.

2. Install the locked dependencies. In a Bash terminal, enter the **direct** connection string for the database you intend to update. Input is hidden; keep the URL private.

   ```bash
   npm ci
   read -r -s -p "Direct PostgreSQL URL: " DIRECT_URL
   printf '\n'
   export DIRECT_URL
   ```

   Keep using this terminal for the remaining commands. Prisma uses `DIRECT_URL` before `DATABASE_URL`; both should refer to the same intended database.

3. Before migrating, report negative stock and pending orders. Review the results and resolve any negative stock explicitly.

   ```bash
   psql "$DIRECT_URL" -v ON_ERROR_STOP=1 <<'SQL'
   BEGIN READ ONLY;
   SELECT id, name, stock FROM "Product" WHERE stock < 0 ORDER BY id;
   SELECT id, "createdAt" FROM "Order" WHERE status = 'PENDING' ORDER BY "createdAt";
   COMMIT;
   SQL
   ```

   Existing pending orders start with no reservation. Cancelling them will not increase stock; successful callbacks for those orders need manual review.

   If the stock reservation migration is **already applied** but the checkout attempt migration is not, also check for shoppers with multiple held orders before applying the unique index:

   ```bash
   psql "$DIRECT_URL" -v ON_ERROR_STOP=1 <<'SQL'
   BEGIN READ ONLY;
   SELECT "userId", COUNT(*) AS held_orders
   FROM "Order"
   WHERE "reservationState" = 'HELD'
   GROUP BY "userId"
   HAVING COUNT(*) > 1;
   COMMIT;
   SQL
   ```

   Reconcile any results before continuing. If the stock migration has not run, the `reservationState` column does not yet exist and this second query is unnecessary.

4. Check the migration history:

   ```bash
   npx prisma migrate status --config prisma7.config.ts
   ```

   Pending migrations are expected. If Prisma reports a failed migration or missing migration history, stop and resolve that before proceeding.

5. Apply pending migrations, regenerate the Prisma client, and check the status again:

   ```bash
   npx prisma migrate deploy --config prisma7.config.ts
   npx prisma generate --config prisma7.config.ts
   npx prisma migrate status --config prisma7.config.ts
   ```

   Apply migrations to a disposable test database first. The seed replaces commerce data and stored product images; it is not needed for this update.

6. Deploy the updated app before reopening checkout. Configure Vercel's `DATABASE_URL` for the same database and set `CRON_SECRET`. Existing orders do not get synthetic checkout attempt keys or cart snapshots.

New checkout orders hold stock for the Paymob intention lifetime (60 minutes) plus a 10-minute buffer. Product detail views, store listings, add-to-cart, and checkout can reclaim expired holds for the products they use. The authenticated Vercel cron provides daily cleanup as a fallback. On a plan with more frequent cron, the schedule can be shortened in `vercel.json`.

### Payment review

In **Admin → Payments**, select **Needs review** to find verified successful payments that could not safely settle an order. The list includes late payments after stock was released, extra payments, mismatched totals, and unmatched or detached orders. The details page shows the reason and Paymob references. These payments do not count toward normal order revenue.

An unmatched payment can be reconciled when a checkout is bound to the same signed Paymob order ID. Cancelling or expiring an order does not reactivate it if a payment arrives later. Review the transaction in Paymob and issue a refund manually if appropriate.

## Current limits

This is a portfolio project. Submitting the same checkout again reuses the original order and payment session when available. A confirmed cart or price change replaces the old hold if the new stock can be reserved. The cart keeps its items until a verified payment is applied, then removes only the purchased quantities that are still there. An older hosted payment link may still be payable after its order is replaced; late successful payments are recorded for manual review and do not reopen the order. The app does not issue refunds automatically. Use test credentials when demonstrating checkout.

