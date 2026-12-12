ALTER TABLE "Order" ADD COLUMN "paymobOrderId" TEXT;

CREATE UNIQUE INDEX "Order_paymobOrderId_key" ON "Order"("paymobOrderId");
