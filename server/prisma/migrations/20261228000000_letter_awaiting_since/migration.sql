-- When a letter was put to someone for a reply: the seven days run from here.
-- Left empty on existing letters, which are counted from their letter date.
ALTER TABLE "LetterEntry" ADD COLUMN "awaitingSince" TIMESTAMP(3);
