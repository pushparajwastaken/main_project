-- Milestone 1 foundation: Better Auth schema alignment, content titles/slugs/
-- ordering, cascade rules, roadmap edge integrity, progress consistency, FK
-- indexes.
--
-- Generated with `prisma migrate diff` and then hand-edited so it is safe on a
-- database that already contains rows:
--   * Account.provider/providerAccountId are RENAMED (not dropped) to keep data.
--   * New NOT NULL columns are added nullable, backfilled, then made NOT NULL.
--   * CHECK constraints (not expressible in Prisma) are added at the end.
-- If existing data violates a new invariant (cross-roadmap edges, duplicate
-- edges, self-loops, a topic twice in one roadmap), this migration fails
-- loudly instead of silently changing data. Fix the rows and re-run.

-- CreateEnum
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- ─── Drop foreign keys whose ON DELETE behaviour changes ─────────────────────
ALTER TABLE "Subject" DROP CONSTRAINT "Subject_sheetId_fkey";
ALTER TABLE "Topic" DROP CONSTRAINT "Topic_subjectId_fkey";
ALTER TABLE "Problem" DROP CONSTRAINT "Problem_topicId_fkey";
ALTER TABLE "Resource" DROP CONSTRAINT "Resource_topicId_fkey";
ALTER TABLE "RoadmapNode" DROP CONSTRAINT "RoadmapNode_roadmapId_fkey";
ALTER TABLE "RoadmapEdge" DROP CONSTRAINT "RoadmapEdge_fromId_fkey";
ALTER TABLE "RoadmapEdge" DROP CONSTRAINT "RoadmapEdge_toId_fkey";
ALTER TABLE "UserTopicProgress" DROP CONSTRAINT "UserTopicProgress_userId_fkey";
ALTER TABLE "UserTopicProgress" DROP CONSTRAINT "UserTopicProgress_topicId_fkey";
ALTER TABLE "UserProblemProgress" DROP CONSTRAINT "UserProblemProgress_userId_fkey";
ALTER TABLE "UserProblemProgress" DROP CONSTRAINT "UserProblemProgress_problemId_fkey";
ALTER TABLE "UserSubjectProgress" DROP CONSTRAINT "UserSubjectProgress_userId_fkey";
ALTER TABLE "UserSubjectProgress" DROP CONSTRAINT "UserSubjectProgress_subjectId_fkey";
ALTER TABLE "UserSheetProgress" DROP CONSTRAINT "UserSheetProgress_userId_fkey";
ALTER TABLE "UserSheetProgress" DROP CONSTRAINT "UserSheetProgress_sheetId_fkey";

-- ─── Auth: User ──────────────────────────────────────────────────────────────
ALTER TABLE "User" ADD COLUMN     "emailVerified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "image" TEXT,
ADD COLUMN     "role" TEXT NOT NULL DEFAULT 'user';

-- ─── Auth: Account (rename to Better Auth field names, keep data) ────────────
ALTER TABLE "Account" RENAME COLUMN "provider" TO "providerId";
ALTER TABLE "Account" RENAME COLUMN "providerAccountId" TO "accountId";
ALTER INDEX "Account_provider_providerAccountId_key" RENAME TO "Account_providerId_accountId_key";

ALTER TABLE "Account" ADD COLUMN     "accessTokenExpiresAt" TIMESTAMP(3),
ADD COLUMN     "idToken" TEXT,
ADD COLUMN     "refreshTokenExpiresAt" TIMESTAMP(3),
ADD COLUMN     "scope" TEXT,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
-- Default only existed to backfill existing rows; Prisma (@updatedAt) sets it.
ALTER TABLE "Account" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- ─── Auth: Session, Verification ─────────────────────────────────────────────
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Verification_pkey" PRIMARY KEY ("id")
);

-- ─── Content: titles, slugs, ordering (backfill existing rows from id) ───────
ALTER TABLE "Sheet" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "slug" TEXT,
ADD COLUMN "title" TEXT;
UPDATE "Sheet" SET "slug" = "id", "title" = "description";
ALTER TABLE "Sheet" ALTER COLUMN "slug" SET NOT NULL,
ALTER COLUMN "title" SET NOT NULL;

ALTER TABLE "Subject" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "slug" TEXT,
ADD COLUMN "title" TEXT;
UPDATE "Subject" SET "slug" = "id", "title" = "description";
ALTER TABLE "Subject" ALTER COLUMN "slug" SET NOT NULL,
ALTER COLUMN "title" SET NOT NULL;

ALTER TABLE "Topic" ADD COLUMN "description" TEXT,
ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "slug" TEXT,
ADD COLUMN "title" TEXT;
UPDATE "Topic" SET "slug" = "id", "title" = "id";
ALTER TABLE "Topic" ALTER COLUMN "slug" SET NOT NULL,
ALTER COLUMN "title" SET NOT NULL;

ALTER TABLE "Problem" ADD COLUMN "difficulty" "Difficulty",
ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "slug" TEXT;
UPDATE "Problem" SET "slug" = "id";
ALTER TABLE "Problem" ALTER COLUMN "slug" SET NOT NULL;

ALTER TABLE "Resource" ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "title" TEXT;
UPDATE "Resource" SET "title" = "description";
ALTER TABLE "Resource" ALTER COLUMN "title" SET NOT NULL;

ALTER TABLE "Roadmap" ADD COLUMN "description" TEXT,
ADD COLUMN "slug" TEXT;
UPDATE "Roadmap" SET "slug" = "id";
ALTER TABLE "Roadmap" ALTER COLUMN "slug" SET NOT NULL;

-- ─── Roadmap edges: record owning roadmap (taken from the source node) ───────
ALTER TABLE "RoadmapEdge" ADD COLUMN "roadmapId" TEXT;
UPDATE "RoadmapEdge" e SET "roadmapId" = n."roadmapId"
FROM "RoadmapNode" n WHERE n."id" = e."fromId";
ALTER TABLE "RoadmapEdge" ALTER COLUMN "roadmapId" SET NOT NULL;

-- ─── Progress: default + normalize completedAt before the CHECK below ───────
ALTER TABLE "UserTopicProgress" ALTER COLUMN "isCompleted" SET DEFAULT false;
ALTER TABLE "UserProblemProgress" ALTER COLUMN "isCompleted" SET DEFAULT false;
ALTER TABLE "UserSubjectProgress" ALTER COLUMN "isCompleted" SET DEFAULT false;
ALTER TABLE "UserSheetProgress" ALTER COLUMN "isCompleted" SET DEFAULT false;

UPDATE "UserTopicProgress" SET "completedAt" = NULL WHERE NOT "isCompleted" AND "completedAt" IS NOT NULL;
UPDATE "UserTopicProgress" SET "completedAt" = CURRENT_TIMESTAMP WHERE "isCompleted" AND "completedAt" IS NULL;
UPDATE "UserProblemProgress" SET "completedAt" = NULL WHERE NOT "isCompleted" AND "completedAt" IS NOT NULL;
UPDATE "UserProblemProgress" SET "completedAt" = CURRENT_TIMESTAMP WHERE "isCompleted" AND "completedAt" IS NULL;
UPDATE "UserSubjectProgress" SET "completedAt" = NULL WHERE NOT "isCompleted" AND "completedAt" IS NOT NULL;
UPDATE "UserSubjectProgress" SET "completedAt" = CURRENT_TIMESTAMP WHERE "isCompleted" AND "completedAt" IS NULL;
UPDATE "UserSheetProgress" SET "completedAt" = NULL WHERE NOT "isCompleted" AND "completedAt" IS NOT NULL;
UPDATE "UserSheetProgress" SET "completedAt" = CURRENT_TIMESTAMP WHERE "isCompleted" AND "completedAt" IS NULL;

-- ─── Indexes ─────────────────────────────────────────────────────────────────
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");
CREATE INDEX "Session_userId_idx" ON "Session"("userId");
CREATE INDEX "Verification_identifier_idx" ON "Verification"("identifier");
CREATE INDEX "Account_userId_idx" ON "Account"("userId");
CREATE UNIQUE INDEX "Sheet_slug_key" ON "Sheet"("slug");
CREATE INDEX "Sheet_position_idx" ON "Sheet"("position");
CREATE INDEX "Subject_sheetId_position_idx" ON "Subject"("sheetId", "position");
CREATE UNIQUE INDEX "Subject_sheetId_slug_key" ON "Subject"("sheetId", "slug");
CREATE INDEX "Topic_subjectId_position_idx" ON "Topic"("subjectId", "position");
CREATE UNIQUE INDEX "Topic_subjectId_slug_key" ON "Topic"("subjectId", "slug");
CREATE INDEX "Problem_topicId_position_idx" ON "Problem"("topicId", "position");
CREATE UNIQUE INDEX "Problem_topicId_slug_key" ON "Problem"("topicId", "slug");
CREATE INDEX "Resource_topicId_position_idx" ON "Resource"("topicId", "position");
CREATE UNIQUE INDEX "Resource_topicId_link_key" ON "Resource"("topicId", "link");
CREATE UNIQUE INDEX "Roadmap_slug_key" ON "Roadmap"("slug");
CREATE INDEX "RoadmapNode_topicId_idx" ON "RoadmapNode"("topicId");
CREATE UNIQUE INDEX "RoadmapNode_roadmapId_topicId_key" ON "RoadmapNode"("roadmapId", "topicId");
CREATE UNIQUE INDEX "RoadmapNode_roadmapId_id_key" ON "RoadmapNode"("roadmapId", "id");
CREATE INDEX "RoadmapEdge_roadmapId_toId_idx" ON "RoadmapEdge"("roadmapId", "toId");
CREATE UNIQUE INDEX "RoadmapEdge_fromId_toId_key" ON "RoadmapEdge"("fromId", "toId");
CREATE INDEX "UserTopicProgress_topicId_idx" ON "UserTopicProgress"("topicId");
CREATE INDEX "UserProblemProgress_problemId_idx" ON "UserProblemProgress"("problemId");
CREATE INDEX "UserSubjectProgress_subjectId_idx" ON "UserSubjectProgress"("subjectId");
CREATE INDEX "UserSheetProgress_sheetId_idx" ON "UserSheetProgress"("sheetId");

-- ─── Foreign keys ────────────────────────────────────────────────────────────
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Subject" ADD CONSTRAINT "Subject_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "Sheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Topic" ADD CONSTRAINT "Topic_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Problem" ADD CONSTRAINT "Problem_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoadmapNode" ADD CONSTRAINT "RoadmapNode_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoadmapEdge" ADD CONSTRAINT "RoadmapEdge_roadmapId_fkey" FOREIGN KEY ("roadmapId") REFERENCES "Roadmap"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoadmapEdge" ADD CONSTRAINT "RoadmapEdge_roadmapId_fromId_fkey" FOREIGN KEY ("roadmapId", "fromId") REFERENCES "RoadmapNode"("roadmapId", "id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "RoadmapEdge" ADD CONSTRAINT "RoadmapEdge_roadmapId_toId_fkey" FOREIGN KEY ("roadmapId", "toId") REFERENCES "RoadmapNode"("roadmapId", "id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserSheetProgress" ADD CONSTRAINT "UserSheetProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserSheetProgress" ADD CONSTRAINT "UserSheetProgress_sheetId_fkey" FOREIGN KEY ("sheetId") REFERENCES "Sheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserSubjectProgress" ADD CONSTRAINT "UserSubjectProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserSubjectProgress" ADD CONSTRAINT "UserSubjectProgress_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserTopicProgress" ADD CONSTRAINT "UserTopicProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserTopicProgress" ADD CONSTRAINT "UserTopicProgress_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserProblemProgress" ADD CONSTRAINT "UserProblemProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "UserProblemProgress" ADD CONSTRAINT "UserProblemProgress_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ─── CHECK constraints (hand-written; Prisma does not model these) ──────────
ALTER TABLE "RoadmapEdge" ADD CONSTRAINT "RoadmapEdge_no_self_loop_check" CHECK ("fromId" <> "toId");

ALTER TABLE "UserSheetProgress" ADD CONSTRAINT "UserSheetProgress_completedAt_check"
  CHECK (("isCompleted" AND "completedAt" IS NOT NULL) OR (NOT "isCompleted" AND "completedAt" IS NULL));
ALTER TABLE "UserSubjectProgress" ADD CONSTRAINT "UserSubjectProgress_completedAt_check"
  CHECK (("isCompleted" AND "completedAt" IS NOT NULL) OR (NOT "isCompleted" AND "completedAt" IS NULL));
ALTER TABLE "UserTopicProgress" ADD CONSTRAINT "UserTopicProgress_completedAt_check"
  CHECK (("isCompleted" AND "completedAt" IS NOT NULL) OR (NOT "isCompleted" AND "completedAt" IS NULL));
ALTER TABLE "UserProblemProgress" ADD CONSTRAINT "UserProblemProgress_completedAt_check"
  CHECK (("isCompleted" AND "completedAt" IS NOT NULL) OR (NOT "isCompleted" AND "completedAt" IS NULL));
