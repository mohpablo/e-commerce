BEGIN;

ALTER TYPE "OrderClosureReason" ADD VALUE 'CHECKOUT_REPLACED';

ALTER TABLE "Order"
  ADD COLUMN "checkoutFingerprint" TEXT,
  ADD COLUMN "checkoutSecret" TEXT,
  ADD COLUMN "checkoutSessionUntil" TIMESTAMP(3);

ALTER TABLE "OrderItem"
  ADD COLUMN "checkoutCartItemId" TEXT,
  ADD COLUMN "checkoutQuantity" INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT "OrderItem_checkout_quantity_valid" CHECK (
    "checkoutQuantity" >= 0 AND "checkoutQuantity" <= "quantity" AND
    ("checkoutCartItemId" IS NOT NULL OR "checkoutQuantity" = 0)
  );

CREATE UNIQUE INDEX "Order_id_userId_key" ON "Order"("id", "userId");
-- An existing duplicate hold must be reconciled explicitly before applying this migration.
CREATE UNIQUE INDEX "Order_one_held_reservation_per_user"
  ON "Order"("userId") WHERE "reservationState" = 'HELD';
CREATE INDEX "OrderItem_checkoutCartItemId_idx" ON "OrderItem"("checkoutCartItemId");

CREATE TABLE "CheckoutAttempt" (
  "userId" TEXT NOT NULL,
  "requestKey" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  CONSTRAINT "CheckoutAttempt_pkey" PRIMARY KEY ("userId", "requestKey"),
  CONSTRAINT "CheckoutAttempt_orderId_userId_fkey" FOREIGN KEY ("orderId", "userId")
    REFERENCES "Order"("id", "userId") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "CheckoutAttempt_orderId_idx" ON "CheckoutAttempt"("orderId");

COMMIT;
