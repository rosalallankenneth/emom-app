import "server-only";

import { getWorkoutHistory } from "./workouts";
import type { TrainingEntry } from "@/lib/training-stats";

// History resolves the legacy, transitional and migrated formats. Only pass
// the fields used for date filtering and aggregation to the client.
export async function getDashboardData(userId: string): Promise<TrainingEntry[]> {
  const workouts = await getWorkoutHistory(userId);
  return workouts.map(({ muscleGroup, workoutDate, durationMinutes }) => ({
    muscleGroup, workoutDate, durationMinutes,
  }));
}
