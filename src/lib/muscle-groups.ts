import type { MuscleGroup } from "@/generated/prisma/enums";

export const MAIN_MUSCLE_GROUPS = [
  "CHEST", "BACK", "SHOULDERS", "QUADS", "HAMSTRINGS",
] as const;

export const MINOR_MUSCLE_GROUPS = [
  "CORE", "BICEPS", "TRICEPS", "CALVES", "MULTIPLE",
] as const;

export const MUSCLE_GROUPS = [
  ...MAIN_MUSCLE_GROUPS, ...MINOR_MUSCLE_GROUPS,
] as const satisfies readonly MuscleGroup[];

export const MUSCLE_GROUP_LABELS = {
  CHEST: "Chest",
  BACK: "Back",
  SHOULDERS: "Shoulders",
  QUADS: "Quads",
  HAMSTRINGS: "Hamstrings",
  CORE: "Core",
  BICEPS: "Biceps",
  TRICEPS: "Triceps",
  CALVES: "Calves",
  MULTIPLE: "Multiple",
} as const satisfies Record<MuscleGroup, string>;

export type { MuscleGroup };
