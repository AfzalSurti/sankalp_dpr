-- Sankalp DPR 2.0 — initial schema

CREATE TYPE "Role" AS ENUM ('ADMIN', 'PMO', 'EMPLOYEE');
CREATE TYPE "LetterCategory" AS ENUM ('INWARD', 'OUTWARD', 'OTHER');
CREATE TYPE "LetterActionType" AS ENUM ('FOLLOW_UP', 'REPLY');
CREATE TYPE "LetterActionStatus" AS ENUM ('PENDING', 'COMPLETED', 'CLOSE');

CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'EMPLOYEE',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "mustChangePw" BOOLEAN NOT NULL DEFAULT true,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_active_idx" ON "User"("role", "active");

CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userAgent" TEXT NOT NULL DEFAULT '',
    "ip" TEXT NOT NULL DEFAULT '',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");
CREATE INDEX "Session_userId_expiresAt_idx" ON "Session"("userId", "expiresAt");

CREATE TABLE "AppState" (
    "key" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,
    CONSTRAINT "AppState_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "AppStateRevision" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "data" JSONB NOT NULL,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AppStateRevision_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AppStateRevision_key_version_idx" ON "AppStateRevision"("key", "version");

CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "number" TEXT NOT NULL DEFAULT '',
    "name" TEXT NOT NULL,
    "client" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Project_code_key" ON "Project"("code");

CREATE TABLE "LetterProject" (
    "id" TEXT NOT NULL,
    "projectNumber" TEXT NOT NULL,
    "projectCode" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "fullName" TEXT NOT NULL DEFAULT '',
    "projectCoordinator" TEXT NOT NULL DEFAULT '',
    "projectEngineer" TEXT NOT NULL DEFAULT '',
    "outwardFormat" TEXT NOT NULL DEFAULT '',
    "linkedProjectId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LetterProject_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "LetterProject_projectNumber_projectCode_key" ON "LetterProject"("projectNumber", "projectCode");
CREATE INDEX "LetterProject_shortName_idx" ON "LetterProject"("shortName");
CREATE INDEX "LetterProject_linkedProjectId_idx" ON "LetterProject"("linkedProjectId");

CREATE TABLE "LetterEntry" (
    "id" TEXT NOT NULL,
    "letterProjectId" TEXT NOT NULL,
    "sortOrder" DOUBLE PRECISION NOT NULL,
    "serialLabel" TEXT NOT NULL,
    "letterDate" TIMESTAMP(3),
    "letterNumber" TEXT NOT NULL DEFAULT '',
    "category" "LetterCategory" NOT NULL,
    "sentBy" TEXT NOT NULL DEFAULT '',
    "sentTo" TEXT NOT NULL DEFAULT '',
    "subject" TEXT NOT NULL DEFAULT '',
    "ccTo" TEXT NOT NULL DEFAULT '',
    "referredTo" TEXT NOT NULL DEFAULT '',
    "referredToUserId" TEXT,
    "subjectCategory" TEXT NOT NULL DEFAULT '',
    "letterLinkUrl" TEXT,
    "outwardSequence" TEXT,
    "needsReply" BOOLEAN,
    "repliedAt" TIMESTAMP(3),
    "replyOfSerial" TEXT,
    "remark" TEXT NOT NULL DEFAULT '',
    "actionType" "LetterActionType",
    "actionStatus" "LetterActionStatus",
    "employeeRemark" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "LetterEntry_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "LetterEntry_letterProjectId_sortOrder_idx" ON "LetterEntry"("letterProjectId", "sortOrder");
CREATE INDEX "LetterEntry_letterProjectId_category_idx" ON "LetterEntry"("letterProjectId", "category");
CREATE INDEX "LetterEntry_letterProjectId_needsReply_repliedAt_idx" ON "LetterEntry"("letterProjectId", "needsReply", "repliedAt");
CREATE INDEX "LetterEntry_letterProjectId_replyOfSerial_idx" ON "LetterEntry"("letterProjectId", "replyOfSerial");
CREATE INDEX "LetterEntry_referredToUserId_actionStatus_idx" ON "LetterEntry"("referredToUserId", "actionStatus");
CREATE INDEX "LetterEntry_referredToUserId_needsReply_repliedAt_idx" ON "LetterEntry"("referredToUserId", "needsReply", "repliedAt");

CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL DEFAULT '',
    "entityId" TEXT NOT NULL DEFAULT '',
    "detail" JSONB,
    "ip" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "AuditLog_entity_entityId_idx" ON "AuditLog"("entity", "entityId");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AppState" ADD CONSTRAINT "AppState_updatedBy_fkey" FOREIGN KEY ("updatedBy") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LetterProject" ADD CONSTRAINT "LetterProject_linkedProjectId_fkey" FOREIGN KEY ("linkedProjectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "LetterEntry" ADD CONSTRAINT "LetterEntry_letterProjectId_fkey" FOREIGN KEY ("letterProjectId") REFERENCES "LetterProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "LetterEntry" ADD CONSTRAINT "LetterEntry_referredToUserId_fkey" FOREIGN KEY ("referredToUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
