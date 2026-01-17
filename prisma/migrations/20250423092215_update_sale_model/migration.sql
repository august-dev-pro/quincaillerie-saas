-- CreateEnum
CREATE TYPE "SaleType" AS ENUM ('CASH', 'CREDIT', 'INSTALLMENT', 'QUOTE');

-- AlterTable
ALTER TABLE "sales" ADD COLUMN     "saleType" "SaleType" NOT NULL DEFAULT 'CASH';
