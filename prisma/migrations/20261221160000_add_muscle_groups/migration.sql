BEGIN;

CREATE TYPE "MuscleGroup" AS ENUM (
  'CHEST', 'BACK', 'SHOULDERS', 'QUADS', 'HAMSTRINGS',
  'CORE', 'BICEPS', 'TRICEPS', 'CALVES', 'MULTIPLE'
);

-- Old and new clients can coexist during the transition. Backfill separately.
ALTER TABLE "WorkoutSession"
  ADD COLUMN "muscleGroup" "MuscleGroup",
  ALTER COLUMN "exercise" DROP NOT NULL,
  ALTER COLUMN "durationMinutes" SET DEFAULT 10,
  ADD CONSTRAINT "WorkoutSession_has_target"
    CHECK ("exercise" IS NOT NULL OR "muscleGroup" IS NOT NULL);

CREATE INDEX "WorkoutSession_userId_muscleGroup_workoutDate_idx"
  ON "WorkoutSession" ("userId", "muscleGroup", "workoutDate");

COMMIT;
