import { getExerciseLabel, type StandardExerciseValue } from "./exercises";
import { MUSCLE_GROUPS, type MuscleGroup } from "./muscle-groups";
import { MAX_DURATION, MAX_NOTE_LENGTH, MIN_DURATION } from "./workout-limits";

const standard = {
  PULL_UPS: "BACK",
  PUSH_UPS: "CHEST",
  ROWS: "BACK",
  DIPS: "CHEST",
  PIKE_PUSH_UPS: "SHOULDERS",
  SQUATS: "QUADS",
  SPLIT_SQUATS: "QUADS",
  RDLS: "HAMSTRINGS",
} satisfies Record<StandardExerciseValue, MuscleGroup>;

// Match only reviewed names, including the spellings in the original records.
const custom = new Map<string, MuscleGroup>([
  ["Declined Push-ups", "CHEST"],
  ["Diamong Pushups", "CHEST"],
  ["Dips and Declined Push-ups", "CHEST"],
  ["Max Push-ups", "CHEST"],
  ["Max Weighted Dips", "CHEST"],
  ["Back Workout with Dumbbells", "BACK"],
  ["Back Workout with Pull-up Bar and Dumbbells", "BACK"],
  ["Back Workout with Rings and Dumbbells", "BACK"],
  ["Cluster Pull-ups", "BACK"],
  ["Dumbbell Rows", "BACK"],
  ["Full Shoulder Workout with Dumbbells", "SHOULDERS"],
  ["Lateral Raises", "SHOULDERS"],
  ["Lateral Raises and Rare Delt Flyes", "SHOULDERS"],
  ["Pike Push-ups and Lateral Raises", "SHOULDERS"],
  ["Shoulder Workout with Bands", "SHOULDERS"],
  ["Pistol Squats", "QUADS"],
  ["Single Leg RDL", "HAMSTRINGS"],
  ["Calf Raises", "CALVES"],
  ["Cindy Circuit", "MULTIPLE"],
  ["Kettle Bell Circuits", "MULTIPLE"],
  ["Lateral Raises and Dumbbell Flyes", "MULTIPLE"],
  ["Lateral Raises, Supinated Curls", "MULTIPLE"],
  ["Pistol Squats and Single Leg RDL", "MULTIPLE"],
  ["Skills Training", "MULTIPLE"],
  ["Split Squats and Single Leg RDLs", "MULTIPLE"],
]);

export type LegacyWorkout = {
  id: string;
  exercise: string | null;
  durationMinutes: number;
  customExerciseName: string | null;
  repsPerMinute: number | null;
  externalLoadKg: number | null;
  notes: string | null;
};

// Only used while the live table still requires an exercise and lacks muscleGroup.
// Preserve all legacy columns on edits. The backfill removes this line exactly once.
export function stageNotes(id: string, group: MuscleGroup, notes: string | null) {
  return `[emom:muscle:v1:${id}:${group}]\n${notes ?? ""}`;
}

export function previewWorkout(row: LegacyWorkout) {
  if (row.notes?.startsWith(`[emom:muscle:v1:${row.id}:`)) {
    const notes = row.notes;
    const group = MUSCLE_GROUPS.find(key => notes.startsWith(stageNotes(row.id, key, null)));
    if (!group) return null;
    return { group, suffix: null, notes: notes.slice(stageNotes(row.id, group, null).length) || null };
  }
  const { exercise, customExerciseName, repsPerMinute, externalLoadKg } = row;
  let group: MuscleGroup | undefined;
  let name: string | null = exercise;
  if (exercise === "OTHER") {
    name = customExerciseName;
    if (name) group = custom.get(name);
  } else if (exercise && Object.prototype.hasOwnProperty.call(standard, exercise)) {
    const key = exercise as StandardExerciseValue;
    group = standard[key];
    name = getExerciseLabel(key);
  }

  if (!group || !name) return null;
  const details = [name];
  if (repsPerMinute !== null) details.push(`${repsPerMinute} reps/min`);
  if (externalLoadKg !== null) details.push(`${externalLoadKg} kg external load`);
  const suffix = details.join(" · ");
  return { group, suffix, notes: row.notes ? `${row.notes}\n\n${suffix}` : suffix };
}

export function reviewWorkout(row: LegacyWorkout, preview: ReturnType<typeof previewWorkout>) {
  const issues: string[] = [];
  if (!preview) issues.push("Unreviewed exercise or missing custom name");
  if (row.exercise !== "OTHER" && row.customExerciseName) {
    issues.push("Unexpected custom name on standard exercise");
  }
  if (row.durationMinutes < MIN_DURATION || row.durationMinutes > MAX_DURATION) {
    issues.push("Duration outside current form limits");
  }
  const invalidReps = row.repsPerMinute === null
    ? row.exercise !== "OTHER" && preview?.suffix !== null
    : row.repsPerMinute < 0 || row.repsPerMinute > 1000;
  if (invalidReps) issues.push("Check original reps/min");
  if (row.externalLoadKg !== null && !(row.externalLoadKg > 0 && row.externalLoadKg <= 1000)) {
    issues.push("Check original load");
  }
  if (preview?.suffix && row.notes?.endsWith(preview.suffix)) {
    issues.push("Notes may already contain the proposed details");
  }
  if (preview?.notes && preview.notes.length > MAX_NOTE_LENGTH) issues.push("Exceeds edit limit");
  return issues;
}
