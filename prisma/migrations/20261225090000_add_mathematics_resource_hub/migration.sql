CREATE TYPE "MathResourceType" AS ENUM ('PDF', 'VIDEO', 'LINK');
CREATE TABLE "MathTopic" (
"id" TEXT NOT NULL, "name" VARCHAR(180) NOT NULL, "slug" VARCHAR(200) NOT NULL,
"title" VARCHAR(220) NOT NULL, "description" TEXT NOT NULL,
"status" "ContentStatus" NOT NULL DEFAULT 'DRAFT', "sortOrder" INTEGER NOT NULL DEFAULT 0,
"publishedAt" TIMESTAMP(3), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
"updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "MathTopic_pkey" PRIMARY KEY ("id"));
CREATE TABLE "MathResource" (
"id" TEXT NOT NULL, "topicId" TEXT NOT NULL, "type" "MathResourceType" NOT NULL,
"title" VARCHAR(220) NOT NULL, "url" VARCHAR(2048), "storageName" VARCHAR(255),
"sortOrder" INTEGER NOT NULL DEFAULT 0, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
"updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "MathResource_pkey" PRIMARY KEY ("id"));
CREATE TABLE "MathNavLink" (
"id" TEXT NOT NULL, "title" VARCHAR(100) NOT NULL, "url" VARCHAR(2048) NOT NULL,
"sortOrder" INTEGER NOT NULL DEFAULT 0, "isActive" BOOLEAN NOT NULL DEFAULT true,
"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
CONSTRAINT "MathNavLink_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "MathTopic_slug_key" ON "MathTopic"("slug");
CREATE INDEX "MathTopic_status_sortOrder_idx" ON "MathTopic"("status", "sortOrder");
CREATE INDEX "MathResource_topicId_sortOrder_idx" ON "MathResource"("topicId", "sortOrder");
CREATE INDEX "MathNavLink_isActive_sortOrder_idx" ON "MathNavLink"("isActive", "sortOrder");
ALTER TABLE "MathResource" ADD CONSTRAINT "MathResource_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "MathTopic"("id") ON DELETE CASCADE ON UPDATE CASCADE;
