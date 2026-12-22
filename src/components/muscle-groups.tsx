"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import {
  MAIN_MUSCLE_GROUPS, MINOR_MUSCLE_GROUPS, MUSCLE_GROUP_LABELS, type MuscleGroup,
} from "@/lib/muscle-groups";
import { trainingPeriod, trainingTrend, type AnalysisPeriod } from "@/lib/training-analytics";
import type { TrainingEntry } from "@/lib/training-stats";
import AnalyticsHeader from "./analytics-header";
import TrainingChart from "./training-chart";
import TrainingSummary from "./training-summary";
import { useTrainingDate } from "./use-training-date";

export default function MuscleGroups({ entries, serverDate }: {
  entries: TrainingEntry[];
  serverDate: string;
}) {
  const today = useTrainingDate(serverDate);
  const [period, setPeriod] = useState<AnalysisPeriod>(30);
  const [group, setGroup] = useState<MuscleGroup>("CHEST");
  const [expanded, setExpanded] = useState(false);
  const workouts = entries.filter(entry => entry.muscleGroup === group);
  const range = trainingPeriod(workouts, today, period);
  const points = trainingTrend(range, "week");
  const last = workouts.find(entry => entry.workoutDate <= today)?.workoutDate;

  function option(key: MuscleGroup) {
    return (
      <button
        type="button" key={key}
        onClick={() => setGroup(key)}
        aria-pressed={key === group}
        className={`min-h-11 rounded-xl border transition-colors ${group === key
          ? "border-brand bg-brand text-brand-foreground"
          : "border-border bg-surface hover:border-brand/60"}`}
      >
        <span className="text-xs font-semibold min-[390px]:text-sm">{MUSCLE_GROUP_LABELS[key]}</span>
      </button>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <AnalyticsHeader title="Muscle groups" period={period} onChange={setPeriod} />
      <div role="group" aria-label="Muscle group" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {MAIN_MUSCLE_GROUPS.map(option)}
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={expanded ? "Hide minor groups" : "Show minor groups"}
          onClick={() => {
            if (expanded && MINOR_MUSCLE_GROUPS.some(key => key === group)) setGroup("CHEST");
            setExpanded(!expanded);
          }}
          className="flex min-h-11 items-center justify-center gap-1 rounded-xl border border-dashed border-border text-muted hover:text-foreground"
        >
          <span className="text-xs font-semibold sm:text-sm">{expanded ? "Less" : "More"}</span>
          <ChevronDown size={15} aria-hidden className={expanded ? "rotate-180" : ""} />
        </button>
        {expanded && MINOR_MUSCLE_GROUPS.map(option)}
      </div>
      <section aria-label={MUSCLE_GROUP_LABELS[group]} className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <div>
            <h2 className="text-lg font-semibold">{MUSCLE_GROUP_LABELS[group]}</h2>
            <p className="text-xs text-muted">
              {last ? "Last trained " + new Date(last).toLocaleDateString("en-PH", {
                day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
              }) : "Never logged"}
            </p>
          </div>
          <Link href={`/workouts?muscleGroup=${group}`} className="flex min-h-11 items-center gap-1 text-xs font-semibold hover:underline">
            View history <ArrowUpRight size={15} aria-hidden />
          </Link>
        </div>
        <TrainingSummary {...range.totals} />
      </section>

      <section className="min-w-0 rounded-2xl border border-border bg-surface p-3.5 sm:p-5">
        <h2 className="text-base font-semibold tracking-tight sm:text-lg">Weekly trends</h2>
        {points.length ? (
          <>
            <p className="mt-1 text-xs text-muted">Monday to Sunday · Only dates in the selected period</p>
            <div className="mt-4 space-y-4">
              {(["minutes", "days"] as const).map(metric => (
                <div key={metric}>
                  <h3 className="mb-1 flex items-center gap-2 text-xs font-semibold sm:text-sm">
                    <span aria-hidden className={`size-2 rounded-full ${metric === "minutes" ? "bg-brand" : "bg-[#6fa8e8]"}`} />
                    {metric === "minutes" ? "Training minutes" : "Training days"}
                  </h3>
                  <TrainingChart points={points} metric={metric} />
                </div>
              ))}
            </div>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted">
            No workouts logged for {MUSCLE_GROUP_LABELS[group]} in this period.
          </p>
        )}
      </section>
    </div>
  );
}
