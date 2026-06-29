-- AlterTable
ALTER TABLE "User" ADD COLUMN     "emailChangeStatus" TEXT,
ADD COLUMN     "leaveBalance" INTEGER NOT NULL DEFAULT 18,
ADD COLUMN     "requestedEmail" TEXT;
