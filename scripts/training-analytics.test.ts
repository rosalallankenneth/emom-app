import { dashboardStats } from "../src/lib/dashboard-periods";
import assert from "node:assert/strict";
import test from "node:test";
import { trainingPeriod, trainingTrend } from "../src/lib/training-analytics";
import { groupRecency, groupTotals, type TrainingEntry } from "../src/lib/training-stats";
import { MUSCLE_GROUPS } from "../src/lib/muscle-groups";

const entry = (workoutDate: string, muscleGroup: TrainingEntry["muscleGroup"] = "CHEST"): TrainingEntry =>
  ({ workoutDate, muscleGroup, durationMinutes: 10 });

test("totals include minor groups and count a date once across all entries", () => {
  const entries = [
    entry("2026-01-06"), entry("2026-01-05"), entry("2026-01-05"),
    entry("2026-01-05", "CORE"), entry("2026-01-04", "MULTIPLE"),
  ];
  const range = trainingPeriod(entries, "2026-01-05", 30);
  assert.deepEqual(range.totals, { minutes: 40, days: 2, average: 20 });
  assert.deepEqual(groupTotals(range.current, ["CHEST", "CORE"]), [
    { group: "CHEST", minutes: 20, days: 1 },
    { group: "CORE", minutes: 10, days: 1 },
  ]);
  const recency = groupRecency(entries, MUSCLE_GROUPS, "2026-01-05");
  assert.equal(recency[0].last, null);
  assert.equal(recency.find(row => row.group === "MULTIPLE")?.elapsed, 1);
  assert.equal(recency.find(row => row.group === "CHEST")?.elapsed, 0);
});

test("rolling windows compare adjacent inclusive periods of the same length", () => {
  const range = trainingPeriod([
    entry("2026-03-31"), entry("2026-03-02"), entry("2026-03-01"),
    entry("2026-01-31"), entry("2026-01-30"),
  ], "2026-03-31", 30);
  assert.equal(range.start, "2026-03-02");
  assert.equal(range.totals.days, 2);
  assert.equal(range.previous?.days, 2);
  assert.equal(range.minutesPerWeek, 20 / (30 / 7));
});

test("Monday weeks include inactive weeks and partial dates across a year boundary", () => {
  const range = trainingPeriod([
    entry("2026-01-13"), entry("2025-12-29"), entry("2025-12-29"), entry("2025-12-28"),
  ], "2026-01-14", null);
  assert.equal(range.previous, null);
  assert.deepEqual(trainingTrend(range, "week"), [
    { start: "2025-12-28", end: "2025-12-28", minutes: 10, days: 1 },
    { start: "2025-12-29", end: "2026-01-04", minutes: 20, days: 1 },
    { start: "2026-01-05", end: "2026-01-11", minutes: 0, days: 0 },
    { start: "2026-01-12", end: "2026-01-14", minutes: 10, days: 1 },
  ]);
});

test("monthly buckets cover leap days, idle months and an empty history", () => {
  const range = trainingPeriod([entry("2024-02-29")], "2024-04-04", null);
  assert.deepEqual(trainingTrend(range, "month"), [
    { start: "2024-02-29", end: "2024-02-29", minutes: 10, days: 1 },
    { start: "2024-03-01", end: "2024-03-31", minutes: 0, days: 0 },
    { start: "2024-04-01", end: "2024-04-04", minutes: 0, days: 0 },
  ]);
  const empty = trainingPeriod([], "2024-04-04", null);
  assert.equal(empty.daysPerWeek, 0);
  assert.deepEqual(trainingTrend(empty, "week"), []);
});

test("dashboard chart counts minutes once per entry and fills idle days and months", () => {
  const entries = [
    entry("2026-03-04"), entry("2026-03-03"), entry("2026-03-03", "CORE"),
    entry("2026-03-01", "MULTIPLE"), entry("2026-01-30"),
  ];
  const month = dashboardStats(entries, "month", "2026-03-03");
  assert.deepEqual(month.points.map(p => p.minutes), [10, 0, 20]);
  assert.equal(month.days, 2);
  const all = dashboardStats(entries, "all", "2026-03-03");
  assert.deepEqual(all.points.map(p => p.minutes), [10, 0, 30]);
  assert.equal(all.points.reduce((sum, point) => sum + point.minutes, 0), all.minutes);
  assert.deepEqual(dashboardStats([], "all", "2026-03-03").points, []);
});
