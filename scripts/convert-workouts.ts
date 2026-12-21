import { isDeepStrictEqual } from "node:util";
import type { MuscleGroup } from "../src/lib/muscle-groups";
import { previewWorkout, reviewWorkout, type LegacyWorkout } from "../src/lib/workout-mapping";

// JSON timestamps retain the exact stored values without a local timezone conversion.
export type SnapshotRow = LegacyWorkout & {
  userId: string;
  workoutDate: string;
  createdAt: string;
  updatedAt: string;
  muscleGroup: MuscleGroup | null;
};

type Transaction = {
  query(sql: string, params: unknown[]): Promise<{ rows: unknown[] }>;
};

export async function readSnapshot(db: Transaction, userId: string, lock = false) {
  if (!userId.trim()) throw new Error("A workout owner is required.");
  const { rows } = await db.query(`
    SELECT to_jsonb(w) AS snapshot FROM "WorkoutSession" w
    WHERE w."userId" = $1 ORDER BY w.id ${lock ? "FOR UPDATE" : ""}
  `, [userId]);
  return rows.map(result => {
    const { snapshot } = result as { snapshot: SnapshotRow };
    return { ...snapshot, muscleGroup: snapshot.muscleGroup ?? null };
  });
}

function converted(row: SnapshotRow) {
  if (row.muscleGroup !== null) return row;
  const preview = previewWorkout(row);
  const issues = reviewWorkout(row, preview);
  if (!row.workoutDate.endsWith("T00:00:00")) issues.push("Unexpected time component");
  if (!preview || issues.length) throw new Error(`Review needed: ${issues.join(", ")}`);
  return { ...row, muscleGroup: preview.group, notes: preview.notes };
}

// Called inside a transaction. The caller supplies a reviewed, stable snapshot.
// Only apply the exact expected changes, or accept an already completed conversion.
export async function convertWorkouts(tx: Transaction, userId: string, snapshot: SnapshotRow[]) {
  if (!snapshot.length || snapshot.some(row => row.userId !== userId)) {
    throw new Error("Snapshot is empty or belongs to another account.");
  }
  const expected = snapshot.map(converted);
  const current = await readSnapshot(tx, userId, true);
  if (isDeepStrictEqual(current, expected)) return 0;
  if (!isDeepStrictEqual(current, snapshot)) {
    throw new Error("Workouts changed since review. Refresh the snapshot.");
  }

  const changes = expected.flatMap(({ id, muscleGroup, notes }, i) =>
    snapshot[i].muscleGroup === null ? [{ id, muscleGroup, notes }] : [],
  );
  const { rows } = await tx.query(`
    UPDATE "WorkoutSession" AS w
    SET "muscleGroup" = patch."muscleGroup", notes = patch.notes
    FROM jsonb_to_recordset($2::jsonb)
      AS patch(id text, "muscleGroup" "MuscleGroup", notes text)
    WHERE w."userId" = $1 AND w.id = patch.id AND w."muscleGroup" IS NULL
    RETURNING w.id
  `, [userId, JSON.stringify(changes)]);

  const after = await readSnapshot(tx, userId);
  if (rows.length !== changes.length || !isDeepStrictEqual(after, expected)) {
    throw new Error("Verification failed. Roll back the workout conversion.");
  }
  return rows.length;
}
