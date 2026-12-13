<!-- coderabbit-ai-generated:v1 -->

# E-commerce project test suite

Copy this `tests/` folder beside `package.json`. If you downloaded the stock-only pack, replace those copies of `tests/README.md` and `tests/stock-reservations.test.ts`. The suite targets repository revision `0ef4f06`. No package scripts or new dependencies are needed.

## Quick run (no database)

From the project root, with Node.js 24:

```bash
npm ci
npx prisma generate --config prisma7.config.ts
node tests/run.mjs
```

This runs 14 checks covering sign-up and login behavior, route authorization, webhook signatures, cron authorization, product media signing, pricing, form validation, payment and order views, and admin filters. The runner skips PostgreSQL checks when their URLs are absent. The old `npm run test:stock` runs only the stock file; use `node tests/run.mjs` for the complete pack.

## Use your actual development database

The 11 write tests can use **the same database your development app uses**, with a dedicated schema such as `portfolio_test_cv`. They refuse the app's normal schema, verify the connection and search path before writing, and clean up synthetic fixtures. They also support a dedicated local database named `ecommerce_reservations_test` on `127.0.0.1`. Never point the runner at production. Use a direct (non-pooler) connection for Neon. The database does not need seeded products or users.

1. Get a direct connection URL to your development database. Keep any credentials private. Set the `schema` query parameter to `portfolio_test_cv`. For example, the **shape** of a Neon URL is `postgresql://USER:PASSWORD@HOST/DB_NAME?sslmode=require&schema=portfolio_test_cv`. If the URL already has a `schema` parameter, replace it. The host, database name and login stay the same.
2. In Bash, read that URL without echoing it. The following migration command is a **one-time preparation for the dedicated test schema**. Skip the migration command if that test schema already has the current migrations. Follow the same steps again when new migrations are added.

```bash
read -r -s -p 'Direct URL ending in &schema=portfolio_test_cv: ' TEST_DATABASE_URL
printf '
'
export TEST_DATABASE_URL

if [[ "$TEST_DATABASE_URL" == *'?schema=portfolio_test_cv' || "$TEST_DATABASE_URL" == *'&schema=portfolio_test_cv' ]]; then
  DIRECT_URL="$TEST_DATABASE_URL" npx prisma migrate deploy --config prisma7.config.ts
else
  printf 'Stop: put schema=portfolio_test_cv at the end of the test URL.
'
fi
```

3. When the one-time preparation succeeds, run:

```bash
TEST_REQUIRE_DATABASE=1 node tests/run.mjs
```

The fixture tests cover catalog search and archived products, cart ownership and limits, inventory version conflicts, category editing and deletion rules, checkout concurrency and retries, payment replay and late payment, customer order access, fulfillment edits, and admin payment/customer reporting. Paymob requests in tests use a simulated response, and media checks only generate signed URLs. Neither contacts real providers.

## Check the app's existing data without writing

Set `TEST_READONLY_DATABASE_URL` to the direct development connection URL **for the real app schema**, typically `public`. Use a read-only database user if you have one. This optional test uses a read-only transaction and checks for negative stock and duplicate active reservations; it prints no customer rows.

```bash
read -r -s -p 'Direct URL for the app schema: ' TEST_READONLY_DATABASE_URL
printf '
'
export TEST_READONLY_DATABASE_URL
node --import tsx --test tests/dev-database.test.ts
```

To run all 26 checks together, set both database URLs and run `TEST_REQUIRE_DATABASE=1 node tests/run.mjs`. Unset the variables when you finish if you want later runs to skip database connections.

## Coverage limits

The automated UI checks render selected React views. For browser coverage, also manually check the storefront on a narrow viewport, tab through search and checkout, sign in with a disposable account, and review an order in the admin dashboard. Real Google OAuth, Paymob checkout, media uploads, and deployment are not exercised. The runner itself does not build, seed, or migrate the app.
