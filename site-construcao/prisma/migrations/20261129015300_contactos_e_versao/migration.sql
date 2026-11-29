-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "contactPeople" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "seedVersion" INTEGER NOT NULL DEFAULT 0;
