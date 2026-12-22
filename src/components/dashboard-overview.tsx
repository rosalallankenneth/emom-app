"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowUpRight, ChevronDown,
} from "lucide-react";
import InlineNewWorkout from "./inline-new-workout";
import {
  DASHBOARD_PERIODS, dashboardPeriod, dashboardStats, type DashboardPeriod,
} from "@/lib/dashboard-periods";
import { MAIN_MUSCLE_GROUPS, MUSCLE_GROUP_LABELS } from "@/lib/muscle-groups";
import { useTrainingDate } from "./use-training-date";
import TrainingSummary from "./training-summary";
import TrainingRecency from "./training-recency";
import type { TrainingEntry } from "@/lib/training-stats";

type Dashboard = ReturnType<typeof dashboardStats>;

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});
const numberFormat = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 1 });

const metrics = [
  { key: "all", label: "All" },
  { key: "minutes", label: "Minutes" },
  { key: "days", label: "Training days" },
] as const;

function GroupChart({ groups }: Pick<Dashboard, "groups">) {
  const [metric, setMetric] = useState<(typeof metrics)[number]["key"]>("all");
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? groups : groups.slice(0, MAIN_MUSCLE_GROUPS.length);
  const maxMinutes = Math.max(1, ...visible.map(row => row.minutes));
  const maxDays = Math.max(1, ...visible.map(row => row.days));
  const hasTraining = visible.some(row => row.days > 0);

  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-5" aria-labelledby="group-title">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <h2 id="group-title" className="text-base font-semibold tracking-tight sm:text-lg">
          <span className="max-[360px]:hidden">Training by muscle group</span>
          <span className="min-[360px]:hidden">Muscle groups</span>
        </h2>
        <button
          type="button"
          aria-expanded={showAll}
          aria-controls="muscle-bars"
          onClick={() => setShowAll(open => !open)}
          className="flex min-h-9 items-center gap-1 rounded-lg text-muted hover:text-foreground"
        >
          <span className="text-xs font-medium">{showAll ? "Main only" : "Show all"}</span>
          <ChevronDown size={14} aria-hidden className={showAll ? "rotate-180" : ""} />
        </button>
      </div>
      <div role="group" aria-label="Chart metric" className="mt-2 grid grid-cols-[0.7fr_1fr_1.4fr] rounded-xl border border-border bg-background p-1">
        {metrics.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={metric === key}
            onClick={() => setMetric(key)}
            className={`min-h-9 rounded-lg transition-colors ${metric === key
              ? "bg-foreground text-background" : "text-muted hover:text-foreground"}`}
          >
            <span className="text-xs font-semibold sm:text-sm">{label}</span>
          </button>
        ))}
      </div>

      <div id="muscle-bars" className="mt-2">
        {!hasTraining ? (
          <p className="py-8 text-center text-sm text-muted">
            {showAll ? "No workouts in this period." : "No main muscle groups trained in this period."}
          </p>
        ) : (
          <>
            <ul className="divide-y divide-border/70">
              {visible.map(({ group, minutes, days }) => (
                <li key={group} className="py-2.5 sm:py-3">
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <span className="text-[13px] font-semibold sm:text-sm">{MUSCLE_GROUP_LABELS[group]}</span>
                    <span className="flex flex-wrap justify-end gap-x-3 text-xs tabular-nums sm:text-[13px]">
                      {metric !== "days" && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-brand" aria-hidden />
                          {numberFormat.format(minutes)} min
                        </span>
                      )}
                      {metric !== "minutes" && (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="size-2 rounded-full bg-[#6fa8e8]" aria-hidden />
                          {numberFormat.format(days)} {days === 1 ? "day" : "days"}
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="space-y-1" aria-hidden>
                    {metric !== "days" && <Bar value={minutes} max={maxMinutes} color="bg-brand" paired={metric === "all"} />}
                    {metric !== "minutes" && <Bar value={days} max={maxDays} color="bg-[#6fa8e8]" paired={metric === "all"} />}
                  </div>
                </li>
              ))}
            </ul>
            {metric === "all" && (
              <p className="mt-1 text-[11px] leading-4 text-muted">
                Each metric is scaled to its own maximum.
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Bar({ value, max, color, paired }: { value: number; max: number; color: string; paired: boolean }) {
  return (
    <div className={`overflow-hidden rounded-full bg-foreground/[0.07] ${paired ? "h-1.5" : "h-2.5"}`}>
      <div
        className={`h-full rounded-full motion-safe:transition-[width] ${color}`}
        style={{ width: `${100 * value / max}%` }}
      />
    </div>
  );
}

function RecentWorkouts({ recent }: Pick<Dashboard, "recent">) {
  return (
    <section className="rounded-2xl border border-border bg-surface px-3.5 py-2 sm:px-5 sm:py-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight sm:text-lg">Recent workouts</h2>
        <Link href="/workouts" className="flex min-h-11 items-center gap-1 text-xs font-semibold hover:underline">
          View history <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
      {recent.length ? (
        <ul className="divide-y divide-border border-t border-border">
          {recent.map(({ muscleGroup, workoutDate, durationMinutes }, index) => (
            <li key={index} className="grid min-h-12 grid-cols-[1fr_auto_auto] items-center gap-3 text-xs sm:grid-cols-[1fr_1fr_auto] sm:gap-6 sm:text-sm">
              <span className="font-semibold">{muscleGroup && MUSCLE_GROUP_LABELS[muscleGroup]}</span>
              <time dateTime={workoutDate} className="text-muted">{dateFormat.format(new Date(workoutDate))}</time>
              <span className="font-medium tabular-nums">{durationMinutes} min</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-5 text-sm text-muted">Your last five main muscle group workouts will appear here.</p>
      )}
    </section>
  );
}

export default function DashboardOverview({
  entries, serverDate,
}: {
  entries: TrainingEntry[];
  serverDate: string;
}) {
  const today = useTrainingDate(serverDate);
  const params = useSearchParams();
  const period = dashboardPeriod(params.get("period"));
  const stats = useMemo(() => dashboardStats(entries, period, today), [entries, period, today]);

  function changePeriod(next: DashboardPeriod) {
    const url = new URL(window.location.href);
    if (next === "month") url.searchParams.delete("period");
    else url.searchParams.set("period", next);
    window.history.replaceState(null, "", url);
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <header className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand sm:text-xs">Dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:mt-3 sm:text-4xl">Training overview</h1>
        </div>
        <InlineNewWorkout />
      </header>

      <section aria-label="Training overview" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-muted">Totals for all groups</p>
          <select
            aria-label="Period"
            value={period}
            onChange={event => changePeriod(dashboardPeriod(event.target.value))}
            className="h-10 rounded-xl border border-border bg-surface px-2 text-sm! font-medium text-foreground"
          >
            {DASHBOARD_PERIODS.map(({ value, label }) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <TrainingSummary days={stats.days} minutes={stats.minutes} average={stats.average} />
      </section>

      <div className="grid min-w-0 items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <GroupChart groups={stats.groups} />
        <TrainingRecency recency={stats.recency} />
      </div>
      <RecentWorkouts recent={stats.recent} />
    </div>
  );
}
