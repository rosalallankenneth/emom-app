import { z } from "zod";
import { MUSCLE_GROUPS } from "./muscle-groups";
import { MAX_DURATION, MAX_NOTE_LENGTH, MIN_DURATION } from "./workout-limits";

export const workoutFields = {
  workoutDate: z.iso.date({ error: "Enter a real calendar date." }),
  durationMinutes: z.coerce.number().int().min(MIN_DURATION).max(MAX_DURATION),
  notes: z.string().max(MAX_NOTE_LENGTH, {
    message: `Notes must not exceed ${MAX_NOTE_LENGTH} characters.`,
  }),
};

// Only these fields can be submitted for group-based workouts. Ownership
// always comes from the authenticated session.
export const muscleWorkoutSchema = z.strictObject({
  ...workoutFields,
  muscleGroup: z.enum(MUSCLE_GROUPS),
  notes: workoutFields.notes.nullish().transform(value => value?.trim() ? value : null),
});

export type MuscleWorkout = z.output<typeof muscleWorkoutSchema>;
