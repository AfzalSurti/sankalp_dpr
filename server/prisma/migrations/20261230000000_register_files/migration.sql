-- The RFP and other papers kept with a letter register
CREATE TABLE "RegisterFile" (
    "id" TEXT NOT NULL,
    "letterProjectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "uploadedBy" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RegisterFile_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "RegisterFile_letterProjectId_idx" ON "RegisterFile"("letterProjectId");

ALTER TABLE "RegisterFile" ADD CONSTRAINT "RegisterFile_letterProjectId_fkey" FOREIGN KEY ("letterProjectId") REFERENCES "LetterProject"("id") ON DELETE CASCADE ON UPDATE CASCADE;
