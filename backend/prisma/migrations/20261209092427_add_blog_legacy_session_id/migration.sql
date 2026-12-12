/*
  Warnings:

  - A unique constraint covering the columns `[legacySessionId]` on the table `Blog` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Blog" ADD COLUMN     "legacySessionId" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Blog_legacySessionId_key" ON "Blog"("legacySessionId");
