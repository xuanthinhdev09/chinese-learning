-- Lesson progress for guest sessions. guestId is an opaque client-generated
-- token — intentionally no foreign keys to users/lessons.
CREATE TABLE "guest_progress" (
    "id" TEXT NOT NULL,
    "guestId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "vocabCompletedAt" TIMESTAMP(3),
    "dialogueCompletedAt" TIMESTAMP(3),
    "exercisesCompletedAt" TIMESTAMP(3),
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "guest_progress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "guest_progress_guestId_lessonId_key" ON "guest_progress"("guestId", "lessonId");
CREATE INDEX "guest_progress_guestId_idx" ON "guest_progress"("guestId");
