"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { MAIN_MUSCLE_GROUPS, MUSCLE_GROUP_LABELS, MUSCLE_GROUPS } from "@/lib/muscle-groups";
import { groupRecency, groupTotals, type TrainingEntry } from "@/lib/training-stats";
import { trainingPeriod, trainingTrend, type AnalysisPeriod } from "@/lib/training-analytics";
import AnalyticsHeader from "./analytics-header";
import TrainingActivityCalendar from "./training-activity-calendar";
import TrainingChart from "./training-chart";
import TrainingRecency from "./training-recency";
import { useTrainingDate } from "./use-training-date";

type Range = ReturnType<typeof trainingPeriod>;
const number = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat("en-PH", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function InsightsSummary({ range }: { range: Range }) {
  const stats = [
    { label: "Training days", value: range.totals.days },
    { label: "Training time", value: range.totals.minutes, unit: "min" },
    { label: "Days per week", value: range.daysPerWeek },
    { label: "Minutes per week", value: range.minutesPerWeek, unit: "min" },
  ];
  return (
    <section className="space-y-2">
      <p className="flex flex-wrap justify-between gap-x-2 text-xs text-muted">
        <span>All muscle groups</span>
        <span>{date.format(new Date(range.start))} – {date.format(new Date(range.end))}</span>
      </p>
      <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface sm:grid-cols-4">
        {stats.map(({ label, value, unit }) => (
          <div key={label} className="px-4 py-3 even:border-l border-border max-sm:nth-[n+3]:border-t sm:border-l sm:border-border sm:p-5 sm:first:border-l-0">
            <dt className="text-xs font-medium text-muted sm:text-sm">{label}</dt>
            <dd className={`mt-1 text-2xl font-bold tracking-tight tabular-nums sm:mt-2 sm:text-3xl ${unit ? "text-brand" : "text-days"}`}>
              {number.format(value)}
              {unit && <span className="ml-1 text-xs font-medium text-muted">{unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Workload({ range, monthly }: { range: Range; monthly: boolean }) {
  const [metric, setMetric] = useState<"minutes" | "days">("minutes");
  const points = trainingTrend(range, monthly ? "month" : "week");
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-1">
        <div>
          <h2 className="text-base font-semibold tracking-tight sm:text-lg"><span className="max-[365px]:sr-only">Overall </span>Workload</h2>
          <p className="mt-1 text-xs text-muted">{monthly ? "Monthly" : "Weekly"} · All groups</p>
        </div>
        <div role="group" aria-label="Workload metric" className="flex rounded-xl border border-border bg-background p-1">
          {(["minutes", "days"] as const).map(key => (
            <button
              type="button"
              key={key}
              aria-pressed={key === metric}
              onClick={() => setMetric(key)}
              className={`min-h-10 rounded-lg px-2 min-[375px]:px-3 sm:px-4 ${key === metric ? "bg-surface text-foreground shadow-sm" : "text-muted"}`}
            >
              <span className="text-[13px] font-semibold sm:text-sm">{key === "minutes" ? "Minutes" : "Days"}</span>
            </button>
          ))}
        </div>
      </div>
      {points.length ? (
        <TrainingChart points={points} metric={metric} monthly={monthly} bars />
      ) : (
        <p className="py-6 text-center text-sm text-muted">No workouts in this period.</p>
      )}
    </section>
  );
}

function Consistency({ range, period }: { range: Range; period: AnalysisPeriod }) {
  const { previous, totals } = range;
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
      <h2 className="text-base font-semibold tracking-tight sm:text-lg">Consistency check</h2>
      {previous ? (
        <>
          <p className="mt-1 text-xs text-muted">Compared with the previous {period} days</p>
          <table className="mt-3 w-full text-right text-xs tabular-nums sm:text-sm">
            <thead className="text-muted">
              <tr>
                <th className="sr-only">Metric</th>
                {["Now", "Prior", "Change"].map(label => <th key={label} className="py-2 font-medium">{label}</th>)}
              </tr>
            </thead>
            <tbody>
              {(["days", "minutes"] as const).map(metric => {
                const change = totals[metric] - previous[metric];
                return (
                  <tr key={metric} className="border-t border-border">
                    <th scope="row" className="py-3 text-left font-medium">{metric === "days" ? "Training days" : "Minutes"}</th>
                    <td>{number.format(totals[metric])}</td>
                    <td className="text-muted">{number.format(previous[metric])}</td>
                    <td className="font-semibold">{change > 0 && "+"}{number.format(change)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted">Choose a shorter period to compare days and minutes with the preceding period.</p>
      )}
    </section>
  );
}

function GroupBreakdown({ entries, range, today }: {
  entries: TrainingEntry[];
  range: Range;
  today: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const groups = showAll ? MUSCLE_GROUPS : MAIN_MUSCLE_GROUPS;
  const distribution = groupTotals(range.current, groups);
  const recency = groupRecency(entries, groups, today);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight">Muscle groups</h2>
        <button
          type="button"
          aria-expanded={showAll}
          aria-controls="group-breakdown"
          onClick={() => setShowAll(!showAll)}
          className="flex min-h-10 items-center gap-1 rounded-xl border border-border bg-surface px-3"
        >
          <span className="text-xs font-medium">{showAll ? "Main only" : "Show all"}</span>
          <ChevronDown size={14} aria-hidden className={showAll ? "rotate-180" : ""} />
        </button>
      </div>
      <div id="group-breakdown" className="grid min-w-0 items-start gap-4 sm:gap-6 lg:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
          <h2 className="text-base font-semibold tracking-tight sm:text-lg">Training distribution</h2>
          <p className="mt-1 text-xs leading-5 text-muted">Share of all minutes in this period</p>
          <ul className="mt-2 divide-y divide-border">
            {distribution.map(({ group, minutes }) => {
              const share = range.totals.minutes ? minutes / range.totals.minutes * 100 : 0;
              return (
                <li key={group} className="flex min-h-14 flex-col justify-center gap-2 sm:min-h-[68px]">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold">{MUSCLE_GROUP_LABELS[group]}</span>
                    <span className="text-xs tabular-nums">
                      {number.format(minutes)} min
                      <span className="ml-2 inline-block w-12 text-right text-muted">{number.format(share)}%</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-foreground/[0.07]" aria-hidden>
                    <div className="h-full rounded-full bg-brand" style={{ width: share + "%" }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <TrainingRecency recency={recency} />
      </div>
    </div>
  );
}

export default function TrainingInsights({ entries, serverDate }: {
  entries: TrainingEntry[];
  serverDate: string;
}) {
  const today = useTrainingDate(serverDate);
  const [period, setPeriod] = useState<AnalysisPeriod>(30);
  const range = trainingPeriod(entries, today, period);

  return (
    <div className="space-y-4 sm:space-y-6">
      <AnalyticsHeader title="Training insights" period={period} onChange={setPeriod} />
      <InsightsSummary range={range} />
      <div className="grid min-w-0 gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Workload range={range} monthly={period === null || period === 183} />
        <Consistency range={range} period={period} />
      </div>
      <GroupBreakdown entries={entries} range={range} today={today} />
      <TrainingActivityCalendar entries={entries} today={today} />
    </div>
  );
}
