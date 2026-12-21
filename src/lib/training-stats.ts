import type { MuscleGroup } from "./muscle-groups";

export type TrainingEntry = {
  workoutDate: string;
  durationMinutes: number;
  muscleGroup: MuscleGroup | null;
};

export function trainingTotals(entries: readonly TrainingEntry[]) {
  const days = new Set(entries.map(entry => entry.workoutDate)).size;
  const minutes = entries.reduce((sum, entry) => sum + entry.durationMinutes, 0);
  return { days, minutes, average: days ? minutes / days : null };
}
