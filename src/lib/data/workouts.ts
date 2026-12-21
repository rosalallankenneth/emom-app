import "server-only";

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { MuscleGroup } from "@/lib/muscle-groups";
import type { MuscleWorkout } from "@/lib/workout-validation";
import { previewWorkout, stageNotes } from "@/lib/workout-mapping";

// Remove the legacy branch after the Phase 6 cutover. Never retry failed writes
// against a different schema. Check before each operation so a deploy can switch.
async function hasMuscleGroup() {
  const [result] = await prisma.$queryRaw<{ available: boolean }[]>`
    SELECT EXISTS (
      SELECT FROM pg_attribute
      WHERE attrelid = '"WorkoutSession"'::regclass
        AND attname = 'muscleGroup' AND NOT attisdropped
    ) AS available
  `;
  return result.available;
}

export type HistoryWorkout = Omit<MuscleWorkout, "muscleGroup"> & {
  id: string;
  muscleGroup: MuscleGroup | null;
};

export async function getWorkoutHistory(
  userId: string,
  filters: { muscleGroup?: MuscleGroup; from?: string; to?: string } = {},
): Promise<HistoryWorkout[]> {
  const { muscleGroup, from, to } = filters;
  const available = await hasMuscleGroup();
  const rows = await prisma.workoutSession.findMany({
    where: {
      userId,
      workoutDate: {
        gte: from ? new Date(from) : undefined,
        lt: to ? new Date(Date.parse(to) + 86_400_000) : undefined,
      },
    },
    select: {
      id: true,
      muscleGroup: available,
      workoutDate: true,
      durationMinutes: true,
      notes: true,
      exercise: true,
      customExerciseName: true,
      repsPerMinute: true,
      externalLoadKg: true,
    },
    orderBy: [{ workoutDate: "desc" }, { createdAt: "desc" }, { id: "desc" }],
  });

  const workouts = rows.map((row): HistoryWorkout => {
    const legacy = row.muscleGroup ? null : previewWorkout(row);
    return {
      id: row.id,
      muscleGroup: row.muscleGroup ?? legacy?.group ?? null,
      notes: legacy ? legacy.notes : row.notes,
      workoutDate: row.workoutDate.toISOString().slice(0, 10),
      durationMinutes: row.durationMinutes,
    };
  });
  // Filter after mapping to include entries that haven't been backfilled yet.
  return muscleGroup ? workouts.filter(row => row.muscleGroup === muscleGroup) : workouts;
}

export async function saveWorkout(userId: string, workout: MuscleWorkout, editId?: string) {
  const id = editId ?? randomUUID();
  const { muscleGroup, notes, durationMinutes, workoutDate } = workout;
  const available = await hasMuscleGroup();
  const data = {
    workoutDate: new Date(workoutDate),
    durationMinutes,
    ...(available ? { muscleGroup, notes } : { notes: stageNotes(id, muscleGroup, notes) }),
  };

  if (editId !== undefined) {
    // Keep original exercise metadata intact, including on reassignment.
    const result = await prisma.workoutSession.updateMany({
      where: { id, userId },
      data,
    });
    return result.count === 1;
  }

  await prisma.workoutSession.create({
    select: { id: true },
    data: { ...data, id, userId, ...(available ? {} : { exercise: "OTHER" }) },
  });
  return true;
}

export async function removeWorkout(userId: string, id: string) {
  const result = await prisma.workoutSession.deleteMany({ where: { id, userId } });
  return result.count === 1;
}
