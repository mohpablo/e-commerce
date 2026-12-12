BEGIN;

CREATE TYPE "PaymentReviewReason" AS ENUM (
  'UNKNOWN_ORDER', 'MISSING_PROVIDER_ORDER', 'ORDER_DELETED', 'CANCELLED_ORDER',
  'EXPIRED_RESERVATION', 'LEGACY_ORDER', 'ADDITIONAL_PAYMENT', 'AMOUNT_OR_CURRENCY_MISMATCH'
);

ALTER TABLE "Payment"
  DROP CONSTRAINT "Payment_orderId_fkey",
  ALTER COLUMN "orderId" DROP NOT NULL,
  ALTER COLUMN "paymobOrderId" DROP NOT NULL,
  ADD COLUMN "orderReference" TEXT,
  ADD COLUMN "reviewReason" "PaymentReviewReason",
  ADD CONSTRAINT "Payment_orderId_fkey" FOREIGN KEY ("orderId")
    REFERENCES "Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX "Payment_reviewReason_createdAt_idx" ON "Payment"("reviewReason", "createdAt");
CREATE INDEX "Payment_paymobOrderId_reviewReason_idx" ON "Payment"("paymobOrderId", "reviewReason");

-- Preserve the original local reference even when PostgreSQL clears the foreign key.
CREATE FUNCTION payment_mark_detached_order() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."orderId" IS NOT NULL AND NEW."orderId" IS NULL THEN
    NEW."orderReference" := COALESCE(NEW."orderReference", OLD."orderId");
    IF NEW."status" = 'SUCCESS' THEN
      NEW."reviewReason" := COALESCE(NEW."reviewReason", 'ORDER_DELETED');
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER "Payment_mark_detached_order"
  BEFORE UPDATE OF "orderId" ON "Payment"
  FOR EACH ROW EXECUTE FUNCTION payment_mark_detached_order();

COMMIT;
