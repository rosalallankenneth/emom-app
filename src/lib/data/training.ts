import "server-only";

import { prisma } from "@/lib/prisma";
import type { TrainingEntry } from "@/lib/training-stats";

// Recency and recent workouts rely on newest-first order. Keep notes private.
export async function getTrainingEntries(userId: string): Promise<TrainingEntry[]> {
  const workouts = await prisma.workoutSession.findMany({
    where: { userId },
    select: { muscleGroup: true, workoutDate: true, durationMinutes: true },
    orderBy: [{ workoutDate: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  });
  return workouts.map(({ muscleGroup, workoutDate, durationMinutes }) => ({
    muscleGroup, workoutDate: workoutDate.toISOString().slice(0, 10), durationMinutes,
  }));
}
