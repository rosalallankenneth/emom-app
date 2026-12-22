import "server-only";

import { prisma } from "@/lib/prisma";
import type { MuscleGroup } from "@/lib/muscle-groups";
import type { MuscleWorkout } from "@/lib/workout-validation";

export type HistoryWorkout = Omit<MuscleWorkout, "muscleGroup"> & {
  id: string;
  muscleGroup: MuscleGroup | null;
};

export async function getWorkoutHistory(
  userId: string,
  filters: { muscleGroup?: MuscleGroup; from?: string; to?: string } = {},
): Promise<HistoryWorkout[]> {
  const { muscleGroup, from, to } = filters;
  const rows = await prisma.workoutSession.findMany({
    where: {
      userId,
      muscleGroup,
      workoutDate: {
        gte: from ? new Date(from) : undefined,
        lt: to ? new Date(Date.parse(to) + 86_400_000) : undefined,
      },
    },
    select: {
      id: true,
      muscleGroup: true,
      workoutDate: true,
      durationMinutes: true,
      notes: true,
    },
    orderBy: [{ workoutDate: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  });

  return rows.map(row => ({
    ...row,
    workoutDate: row.workoutDate.toISOString().slice(0, 10),
  }));
}

export async function saveWorkout(userId: string, workout: MuscleWorkout, editId?: string) {
  const { muscleGroup, notes, durationMinutes, workoutDate } = workout;
  const data = { muscleGroup, notes, durationMinutes, workoutDate: new Date(workoutDate) };

  if (editId !== undefined) {
    // Keep original exercise metadata intact, including on reassignment.
    const result = await prisma.workoutSession.updateMany({
      where: { id: editId, userId },
      data,
    });
    return result.count === 1;
  }

  await prisma.workoutSession.create({
    select: { id: true },
    data: { ...data, userId },
  });
  return true;
}

export async function removeWorkout(userId: string, id: string) {
  const result = await prisma.workoutSession.deleteMany({ where: { id, userId } });
  return result.count === 1;
}
