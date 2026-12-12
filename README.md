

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

Automated tests are not implemented yet.

For deployment, configure the production origin, provider settings, and storage hostname. The current `npm run build` also runs database migrations. To apply migrations as a separate release step, use the explicit Prisma migration command above and set the build command to:

```bash
npx prisma generate --config prisma7.config.ts && npx next build
```

For a self-hosted Node deployment, start the built app with `npm start`.

## Current limits

This is a portfolio project. Checkout does not reserve or decrement stock, and repeated checkout submissions can create separate pending orders. The cart is cleared for the submitted lines when a payment session starts, before confirmation. Late successful payments on cancelled orders are logged for manual review. Use test credentials when demonstrating checkout.

