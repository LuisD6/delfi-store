-- AlterTable (non-destructive payment metadata extension)
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentProvider" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "transactionId" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "cardBrand" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "cardLast4" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "paymentFailureReason" TEXT;
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "receiptNumber" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "Order_transactionId_idx" ON "Order"("transactionId");
