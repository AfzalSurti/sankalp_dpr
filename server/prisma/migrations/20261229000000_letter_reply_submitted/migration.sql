-- What the person a letter was referred to sent in, kept in front of the
-- office until somebody says OK to it.
ALTER TABLE "LetterEntry" ADD COLUMN "replySubmittedAt" TIMESTAMP(3);
ALTER TABLE "LetterEntry" ADD COLUMN "replySubmittedBy" TEXT NOT NULL DEFAULT '';
ALTER TABLE "LetterEntry" ADD COLUMN "replyLetterId" TEXT;
ALTER TABLE "LetterEntry" ADD COLUMN "replySeenAt" TIMESTAMP(3);
