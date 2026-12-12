BEGIN;

CREATE TYPE "ReservationState" AS ENUM ('NONE', 'HELD', 'CONSUMED', 'RELEASED');
CREATE TYPE "OrderClosureReason" AS ENUM ('INTENTION_FAILED', 'PAYMENT_FAILED', 'ADMIN_CANCELLED', 'STALE_CANCELLED', 'EXPIRED');

ALTER TABLE "Product"
  ADD COLUMN "stockVersion" INTEGER NOT NULL DEFAULT 0,
  ADD CONSTRAINT "Product_stock_nonnegative" CHECK ("stock" >= 0);

-- Existing orders never reserved stock; leave their quantities and statuses unchanged.
ALTER TABLE "Order"
  ADD COLUMN "reservationState" "ReservationState" NOT NULL DEFAULT 'NONE',
  ADD COLUMN "reservationExpiresAt" TIMESTAMP(3),
  ADD COLUMN "closureReason" "OrderClosureReason",
  ADD CONSTRAINT "Order_held_reservation_expires" CHECK (
    "reservationState" <> 'HELD' OR
    ("status" = 'PENDING' AND "reservationExpiresAt" IS NOT NULL)
  );

CREATE INDEX "Order_reservationState_reservationExpiresAt_idx"
  ON "Order"("reservationState", "reservationExpiresAt");

COMMIT;
