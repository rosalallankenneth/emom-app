import { MAIN_MUSCLE_GROUPS, MUSCLE_GROUPS, type MuscleGroup } from "./muscle-groups";
import { daysBetween, mondayOf } from "./training-dates";
import { trainingTotals, type TrainingEntry } from "./training-stats";

export const DASHBOARD_PERIODS = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "year", label: "This year" },
  { value: "all", label: "All time" },
] as const;

export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number]["value"];

export function dashboardPeriod(value: string | null | undefined): DashboardPeriod {
  return DASHBOARD_PERIODS.find(period => period.value === value)?.value ?? "month";
}

function startOfPeriod(period: DashboardPeriod, today: string) {
  switch (period) {
    case "week": return mondayOf(today);
    case "month": return today.slice(0, 7) + "-01";
    case "year": return today.slice(0, 4) + "-01-01";
    case "all": return "";
  }
}

function isMain(group: MuscleGroup | null): group is (typeof MAIN_MUSCLE_GROUPS)[number] {
  return MAIN_MUSCLE_GROUPS.some(key => key === group);
}

// getWorkoutHistory returns newest first, with ties broken by creation time.
export function dashboardStats(entries: readonly TrainingEntry[], period: DashboardPeriod, today: string) {
  const start = startOfPeriod(period, today);
  const completed = entries.filter(entry => entry.workoutDate <= today);
  const selected = completed.filter(entry => entry.workoutDate >= start);
  const groups = MUSCLE_GROUPS.map(group => {
    const { minutes, days } = trainingTotals(selected.filter(entry => entry.muscleGroup === group));
    return { group, minutes, days };
  });

  const recency = MAIN_MUSCLE_GROUPS.map(group => {
    const last = completed.find(entry => entry.muscleGroup === group)?.workoutDate ?? null;
    return { group, last, elapsed: last ? daysBetween(last, today) : null };
  }).sort((a, b) => (a.last ?? "").localeCompare(b.last ?? ""));

  const recent = completed.filter(entry => isMain(entry.muscleGroup)).slice(0, 5);
  return { ...trainingTotals(selected), groups, recency, recent };
}
