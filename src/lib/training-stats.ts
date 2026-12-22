import { daysBetween } from "./training-dates";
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

export function groupTotals(entries: readonly TrainingEntry[], groups: readonly MuscleGroup[]) {
  return groups.map(group => {
    const { minutes, days } = trainingTotals(entries.filter(entry => entry.muscleGroup === group));
    return { group, minutes, days };
  });
}

// History is newest first, with ties broken by creation time.
export function groupRecency(entries: readonly TrainingEntry[], groups: readonly MuscleGroup[], today: string) {
  return groups.map(group => {
    const last = entries.find(entry => entry.muscleGroup === group && entry.workoutDate <= today)?.workoutDate ?? null;
    return { group, last, elapsed: last ? daysBetween(last, today) : null };
  }).sort((a, b) => (a.last ?? "").localeCompare(b.last ?? ""));
}
