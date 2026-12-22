import { daysBetween, mondayOf } from "./training-dates";
import { trainingTotals, type TrainingEntry } from "./training-stats";

export const ANALYSIS_PERIODS = [
  { days: 30, label: "30 days" },
  { days: 90, label: "90 days" },
  { days: 183, label: "6 months" },
  { days: null, label: "All time" },
] as const;

export type AnalysisPeriod = (typeof ANALYSIS_PERIODS)[number]["days"];

function shiftDate(date: string, days: number) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function trainingPeriod(entries: TrainingEntry[], today: string, period: AnalysisPeriod) {
  const completed = entries.filter(entry => entry.workoutDate <= today);
  const start = period === null
    ? completed.reduce((first, entry) => entry.workoutDate < first ? entry.workoutDate : first, today)
    : shiftDate(today, 1 - period);
  const current = completed.filter(entry => entry.workoutDate >= start);
  const previousStart = period === null ? null : shiftDate(start, -period);
  const previous = previousStart === null ? null : trainingTotals(completed.filter(
    entry => entry.workoutDate >= previousStart && entry.workoutDate < start,
  ));
  const weeks = Math.max(1, (daysBetween(start, today) + 1) / 7);
  const totals = trainingTotals(current);
  return {
    start, end: today, current, previous, totals,
    daysPerWeek: totals.days / weeks,
    minutesPerWeek: totals.minutes / weeks,
  };
}

export type TrendPoint = { start: string; end: string; days: number; minutes: number };

function nextMonth(start: string) {
  const date = new Date(start);
  date.setUTCMonth(date.getUTCMonth() + 1);
  return date.toISOString().slice(0, 10);
}

export function trainingTrend(
  { current, start, end }: Pick<ReturnType<typeof trainingPeriod>, "current" | "start" | "end">,
  interval: "day" | "week" | "month",
): TrendPoint[] {
  if (!current.length) return [];

  function bucket(date: string) {
    if (interval === "month") return date.slice(0, 7) + "-01";
    return interval === "week" ? mondayOf(date) : date;
  }
  const buckets = new Map<string, TrainingEntry[]>();
  for (const entry of current) {
    const key = bucket(entry.workoutDate);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(entry);
  }

  // Fill idle weeks/months and clip the labels for partial periods at each end.
  const result: TrendPoint[] = [];
  for (let key = bucket(start); key <= end;) {
    const next = interval === "month" ? nextMonth(key) : shiftDate(key, interval === "week" ? 7 : 1);
    const { days, minutes } = trainingTotals(buckets.get(key) ?? []);
    result.push({
      start: key < start ? start : key,
      end: next > end ? end : shiftDate(next, -1),
      days, minutes,
    });
    key = next;
  }
  return result;
}
