import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { Client } from "pg";
import { MUSCLE_GROUPS, MUSCLE_GROUP_LABELS, type MuscleGroup } from "../src/lib/muscle-groups";
import { muscleWorkoutSchema } from "../src/lib/workout-validation";
import { previewWorkout, reviewWorkout, type LegacyWorkout } from "../src/lib/workout-mapping";

type Row = LegacyWorkout & {
  day: string;
  midnight: boolean;
  muscleGroup: MuscleGroup | null;
};

async function readWorkouts(userId: string, connectionString: string) {
  const client = new Client({ connectionString, connectionTimeoutMillis: 10000 });
  try {
    await client.connect();
    await client.query("BEGIN READ ONLY");
    try {
      // The app stores date-only UTC values in a timestamp without time zone.
      const result = await client.query<Row>(`
        SELECT w.id, to_char(w."workoutDate", 'YYYY-MM-DD') AS day,
               w."workoutDate"::time = time '00:00' AS midnight,
               w.exercise, w."customExerciseName", w."durationMinutes",
               w."repsPerMinute", w."externalLoadKg", w.notes,
               to_jsonb(w)->>'muscleGroup' AS "muscleGroup"
        FROM "WorkoutSession" w
        WHERE w."userId" = $1
        ORDER BY w."workoutDate", w."createdAt", w.id
      `, [userId]);
      return result.rows;
    } finally {
      await client.query("ROLLBACK");
    }
  } finally {
    await client.end();
  }
}

function auditRow(row: Row) {
  const issues: string[] = [];
  const preview = row.muscleGroup ? null : previewWorkout(row);
  const group = row.muscleGroup ?? preview?.group;
  if (row.muscleGroup) {
    const result = muscleWorkoutSchema.safeParse({
      workoutDate: row.day, muscleGroup: row.muscleGroup,
      durationMinutes: row.durationMinutes, notes: row.notes,
    });
    if (!result.success) issues.push("Check saved workout fields");
  } else {
    issues.push(...reviewWorkout(row, preview));
  }
  if (!row.midnight) issues.push("Unexpected time component");
  return {
    day: row.day,
    exercise: row.customExerciseName || row.exercise,
    minutes: row.durationMinutes,
    group: group ? MUSCLE_GROUP_LABELS[group] : null,
    appendToNotes: preview?.suffix ?? null,
    originalLength: row.notes?.length ?? 0,
    proposedLength: row.muscleGroup ? (row.notes?.length ?? 0) : (preview?.notes?.length ?? null),
    issues,
  };
}

function totals(entries: ReturnType<typeof auditRow>[]) {
  return {
    entries: entries.length,
    days: new Set(entries.map(entry => entry.day)).size,
    minutes: entries.reduce((sum, entry) => sum + entry.minutes, 0),
  };
}

async function main() {
  const { DATABASE_URL, WORKOUT_AUDIT_USER_ID } = process.env;
  if (!DATABASE_URL || !WORKOUT_AUDIT_USER_ID?.trim()) {
    throw new Error("Set DATABASE_URL and WORKOUT_AUDIT_USER_ID for a single account.");
  }
  const rows = await readWorkouts(WORKOUT_AUDIT_USER_ID, DATABASE_URL);
  if (!rows.length) throw new Error("No workouts found. Verify the selected account.");

  const entries = rows.map(auditRow);
  const custom = rows.filter(row => row.exercise === "OTHER");
  const summary = {
    original: totals(entries),
    assigned: rows.filter(row => row.muscleGroup !== null).length,
    mapped: totals(entries.filter(entry => entry.group !== null)),
    groups: MUSCLE_GROUPS.map(key => MUSCLE_GROUP_LABELS[key]).map(group => ({
      group, ...totals(entries.filter(entry => entry.group === group)),
    })),
    customEntries: custom.length,
    customNames: new Set(custom.map(row => row.customExerciseName)).size,
    existingNotes: entries.filter(entry => entry.originalLength > 0).length,
    longestProposedNote: entries.reduce((max, entry) => Math.max(max, entry.proposedLength ?? 0), 0),
    needsReview: entries.filter(entry => entry.issues.length > 0).length,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (process.argv.includes("--report")) {
    await mkdir(".workout-audit", { recursive: true });
    const path = ".workout-audit/preview.json";
    await writeFile(path, JSON.stringify({ summary, entries }, null, 2) + "\n");
    console.log(`Local preview saved to ${path}`);
  }
  if (summary.needsReview) process.exitCode = 2;
}

main().catch((error: Error & { code?: string }) => {
  const reason = error.code ?? error.message.replace(/postgres(ql)?:\/\/\S+/gi, "[private URL]");
  console.error("Workout audit failed:", reason);
  process.exitCode = 1;
});
