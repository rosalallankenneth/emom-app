import { MAIN_MUSCLE_GROUPS, MUSCLE_GROUPS, type MuscleGroup } from "./muscle-groups";
import { trainingTrend } from "./training-analytics";
import { mondayOf } from "./training-dates";
import { groupRecency, groupTotals, trainingTotals, type TrainingEntry } from "./training-stats";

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

// getTrainingEntries returns newest first, with ties broken by creation time.
export function dashboardStats(entries: readonly TrainingEntry[], period: DashboardPeriod, today: string) {
  const start = startOfPeriod(period, today);
  const completed = entries.filter(entry => entry.workoutDate <= today);
  const selected = completed.filter(entry => entry.workoutDate >= start);
  const groups = groupTotals(selected, MUSCLE_GROUPS);
  const recency = groupRecency(completed, MAIN_MUSCLE_GROUPS, today);
  const recent = completed.filter(entry => isMain(entry.muscleGroup)).slice(0, 5);
  const monthly = period === "year" || period === "all";
  const points = trainingTrend(
    { current: selected, start: start || selected.at(-1)?.workoutDate || today, end: today },
    monthly ? "month" : "day",
  );
  return { ...trainingTotals(selected), groups, recency, recent, points, monthly };
}
