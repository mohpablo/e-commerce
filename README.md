

# Store — E-commerce Portfolio

A full stack shop with a customer storefront, a role protected admin dashboard, and hosted Paymob checkout in EGP. Built with Next.js, TypeScript, PostgreSQL, and Prisma.

**Live demo:** [Open the storefront](https://e-commerce-seven-ashen-54.vercel.app/)

## What you can do

| As a shopper | As an admin |
| --- | --- |
| Browse categories and search, sort, or page through the catalog. | Create and edit products and categories, manage product images, and archive products. |
| Create an account, sign in with email or Google, and keep a cart across sessions. | Review orders, edit shipping details, and update fulfillment status. |
| Enter delivery details, continue to Paymob, and check payment status and order history. | Browse customer and payment records and see revenue, recent orders, and low stock in the dashboard. |

**Suggested walkthrough:** Start at `/`, search the catalog at `/products`, then open a product and add it to your cart after signing in. With Paymob test credentials configured, continue through `/checkout` and check the result and `/orders`. With an admin account, open `/admin` and follow the order from the dashboard to its detail page.

## How it works

- **Request flow:** Next.js pages and Server Actions call services, which handle validation and business rules. Repositories handle Prisma queries and database transactions.
- **Checkout pricing:** The server calculates prices in minor currency units and asks the shopper to review the total if the cart or prices have changed. Order items store the product name and unit price at checkout.
- **Payment confirmation:** Checkout binds the Paymob order ID to the local order. The webhook verifies the HMAC and checks the order binding, amount, and currency before updating a pending order and inserting a payment in one transaction. The result page reads the signed-in shopper’s order from the database.
- **Catalog and media:** Search and pagination run in PostgreSQL. Product images are stored in Neon Object Storage and loaded through signed URLs.

| Where to look | What’s there |
| --- | --- |
| [`app/`](app/) | Storefront, auth and admin routes, Server Actions, and the Paymob webhook |
| [`services/`](services/) | Business rules and Zod validation |
| [`repositories/`](repositories/) | Database queries and transactions |
| [`components/`](components/) | Storefront, admin, and shared UI |
| [`prisma/`](prisma/) | Schema, migrations, and optional demo data |

## Run locally

Use Node.js 24 and npm. Start with a disposable Neon Postgres database. To add demo images or browse products that already have images, also configure a Neon Object Storage bucket. Google credentials are needed for Google sign-in; Paymob test credentials are needed for checkout.

```bash
npm ci
cp .env.example .env
```

Fill in `.env` before running the Prisma commands. Keep credentials out of Git.

| Setting | What to use |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string for the app. |
| `DIRECT_URL` | Optional direct database connection for Prisma CLI commands. When present, it takes precedence in the Prisma config. |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | A fresh secret and the app origin, such as `http://localhost:3000`. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Required only for the optional demo seed. Set an email and a password for the seed admin. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth credentials for the sign-in flow. |
| `NEXT_PUBLIC_APP_URL` | The app base URL used for the Paymob return and webhook URLs. Use a publicly reachable HTTPS URL for end-to-end payment testing. |
| `PAYMOB_BASE_URL`, `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, `PAYMOB_INTEGRATION_ID`, `PAYMOB_HMAC_SECRET` | Values for your Paymob test integration. The app appends `/v1/intention/` to the base URL and sets the notification path to `/api/webhooks/paymob`. |
| `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `NEON_STORAGE_BUCKET` | Endpoint, region, credentials, and bucket name for Neon Object Storage. Update [`next.config.ts`](next.config.ts) to allow your bucket’s image hostname. |
| `CRON_SECRET` | Secret used to authenticate Vercel reservation cleanup requests. |

```bash
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run dev
```

Open `http://localhost:3000`. A fresh database starts with an empty catalog. To add products without seeding, create an account through the app and have the database owner explicitly set that account’s role to `ADMIN` before signing in again.

**Optional demo data:** `npx prisma db seed --config prisma7.config.ts` replaces existing commerce data, deletes stored product images referenced by that database, and provisions a demo admin. Use it only with a disposable private database and bucket. The seed requires both admin variables before it deletes anything. It leaves an existing admin unchanged and stops if the email belongs to an existing non-admin. Provision a separate admin for any shared deployment.

## Checks and deployment

Run lint and type checks after installing dependencies and generating the Prisma client:

```bash
npm run lint
npx next typegen
npx tsc --noEmit
```

### Run the tests

The stock, checkout, and payment test suite uses `tsx` and Node's built-in test runner.

Run the non-database checks from the project root:

```bash
npm ci
npx prisma generate --config prisma7.config.ts
npm run test:stock
```

These checks cover Paymob webhook signatures and admin actions. If `TEST_DATABASE_URL` is unset, the PostgreSQL integration checks are skipped.

To run the complete suite, create a disposable PostgreSQL database named `ecommerce_reservations_test` on `127.0.0.1` and apply the project migrations. The test runner refuses remote hosts and other database names.

```bash
createdb ecommerce_reservations_test
TEST_DATABASE_URL="postgresql://USER:PASSWORD@127.0.0.1:5432/ecommerce_reservations_test?sslmode=disable"
DATABASE_URL="$TEST_DATABASE_URL" DIRECT_URL="$TEST_DATABASE_URL" \
npx prisma migrate deploy --config prisma7.config.ts
TEST_REQUIRE_DATABASE=1 TEST_DATABASE_URL="$TEST_DATABASE_URL" npm run test:stock
```

Replace `USER` and `PASSWORD` with credentials that can read and write the test database. The suite creates and cleans up synthetic users, carts, orders, and payments. It never uses `DATABASE_URL`, builds or seeds the app, or calls the real Paymob API.

For deployment, configure the production origin, provider settings, and storage hostname. The current `npm run build` also runs database migrations. To apply migrations as a separate release step, use the explicit Prisma migration command above and set the build command to:

```bash
npx prisma generate --config prisma7.config.ts && npx next build
```

For a self-hosted Node deployment, start the built app with `npm start`.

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

