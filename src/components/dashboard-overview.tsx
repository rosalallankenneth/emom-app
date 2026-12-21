"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState, useSyncExternalStore } from "react";
import {
  ArrowUpRight, CalendarDays, ChevronDown, ChevronRight, Clock3, Timer,
} from "lucide-react";
import InlineNewWorkout from "./inline-new-workout";
import {
  DASHBOARD_PERIODS, dashboardPeriod, dashboardStats, type DashboardPeriod,
} from "@/lib/dashboard-periods";
import { MAIN_MUSCLE_GROUPS, MUSCLE_GROUP_LABELS } from "@/lib/muscle-groups";
import { getLocalDate } from "@/lib/training-dates";
import type { TrainingEntry } from "@/lib/training-stats";

type Dashboard = ReturnType<typeof dashboardStats>;

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});
const numberFormat = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 1 });

function subscribeToDayChange(refresh: () => void) {
  const timer = window.setInterval(refresh, 60_000);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", refresh);
  };
}

function Summary({ days, minutes, average }: Pick<Dashboard, "days" | "minutes" | "average">) {
  const stats = [
    { label: "Training days", value: numberFormat.format(days), unit: "", icon: CalendarDays },
    { label: "Training time", value: numberFormat.format(minutes), unit: "min", icon: Clock3 },
    {
      label: "Avg. per training day", shortLabel: "Avg. per day",
      value: average === null ? "—" : numberFormat.format(average),
      unit: average === null ? "" : "min", icon: Timer,
    },
  ];

  return (
    <dl className="grid grid-cols-3 gap-1.5 min-[375px]:gap-2 sm:gap-4" aria-label="Training totals">
      {stats.map(({ label, shortLabel, value, unit, icon: Icon }) => (
        <div key={label} className="min-w-0 rounded-2xl border border-border bg-surface px-2 py-3 min-[390px]:px-3 sm:p-5">
          <dt className="flex flex-col items-start gap-2 text-[11px] font-medium leading-4 text-muted sm:flex-row-reverse sm:items-center sm:justify-between sm:text-sm">
            <Icon size={17} strokeWidth={1.8} className="text-foreground/70 sm:size-5" aria-hidden />
            {shortLabel ? (
              <span>
                <span aria-hidden className="sm:hidden">{shortLabel}</span>
                <span className="sr-only sm:not-sr-only">{label}</span>
              </span>
            ) : label}
          </dt>
          <dd className="mt-1 flex flex-wrap items-baseline gap-x-1 text-base font-semibold leading-tight tracking-tight tabular-nums min-[360px]:text-lg min-[390px]:text-xl sm:mt-3 sm:text-3xl">
            {value}
            {unit && <span className="text-[11px] font-medium tracking-normal text-muted sm:text-sm">{unit}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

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

function TrainingRecency({ recency }: Pick<Dashboard, "recency">) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
      <h2 className="text-base font-semibold tracking-tight sm:text-lg">Training recency</h2>
      <p className="mt-1 text-xs leading-5 text-muted">Last trained across your full history</p>
      <ul className="mt-2 divide-y divide-border">
        {recency.map(({ group, last, elapsed }) => (
          <li key={group}>
            <Link
              href={`/workouts?muscleGroup=${group}`}
              className="flex min-h-14 items-center justify-between gap-2 rounded-lg py-2 hover:bg-background/60 sm:min-h-[68px]"
            >
              <div>
                <p className="text-sm font-semibold">{MUSCLE_GROUP_LABELS[group]}</p>
                {last && <time dateTime={last} className="block text-xs text-muted">{dateFormat.format(new Date(last))}</time>}
              </div>
              <span className="flex items-center gap-1 text-xs font-medium tabular-nums">
                <span className={`rounded-lg px-2 py-1 ${elapsed === 0 ? "bg-brand text-brand-foreground" : "bg-background"}`}>
                  {elapsed === null ? "Never logged" : elapsed === 0 ? "Today" : elapsed === 1 ? "1 day ago" : `${elapsed} days ago`}
                </span>
                <ChevronRight size={15} className="text-muted" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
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
  const today = useSyncExternalStore(subscribeToDayChange, getLocalDate, () => serverDate);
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
        <Summary days={stats.days} minutes={stats.minutes} average={stats.average} />
      </section>

      <div className="grid min-w-0 items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <GroupChart groups={stats.groups} />
        <TrainingRecency recency={stats.recency} />
      </div>
      <RecentWorkouts recent={stats.recent} />
    </div>
  );
}
