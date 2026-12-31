/*
  Warnings:

  - You are about to drop the column `ip` on the `ContactMessage` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "AuditLog_adminUserId_createdAt_idx";

-- DropIndex
DROP INDEX "AuditLog_createdAt_idx";

-- DropIndex
DROP INDEX "AuditLog_entity_entityId_idx";

-- DropIndex
DROP INDEX "BlogPost_createdAt_idx";

-- DropIndex
DROP INDEX "BlogPost_published_createdAt_idx";

-- DropIndex
DROP INDEX "BlogPost_published_idx";

-- DropIndex
DROP INDEX "BlogPost_slug_published_idx";

-- DropIndex
DROP INDEX "Certification_createdAt_idx";

-- DropIndex
DROP INDEX "Certification_titleFr_year_issuer_key";

-- DropIndex
DROP INDEX "Certification_year_idx";

-- DropIndex
DROP INDEX "ContactMessage_createdAt_idx";

-- DropIndex
DROP INDEX "ContactMessage_read_createdAt_idx";

-- DropIndex
DROP INDEX "Education_order_idx";

-- DropIndex
DROP INDEX "LoginAttempt_email_createdAt_idx";

-- DropIndex
DROP INDEX "Project_createdAt_idx";

-- DropIndex
DROP INDEX "Project_status_createdAt_idx";

-- DropIndex
DROP INDEX "Project_status_idx";

-- DropIndex
DROP INDEX "Skill_categoryId_order_idx";

-- DropIndex
DROP INDEX "SkillCategory_order_idx";

-- AlterTable
ALTER TABLE "AdminUser" ADD COLUMN     "profileImageUrl" TEXT;

-- AlterTable
ALTER TABLE "ContactMessage" DROP COLUMN "ip";

-- AlterTable
ALTER TABLE "LoginAttempt" ALTER COLUMN "success" DROP DEFAULT;
