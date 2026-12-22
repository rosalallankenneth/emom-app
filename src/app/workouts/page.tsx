import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/app-shell";
import DeleteWorkoutButton from "@/components/delete-workout-button";
import EditWorkoutModal from "@/components/edit-workout-modal";
import InlineNewWorkout from "@/components/inline-new-workout";
import WorkoutHistoryFilters from "@/components/workout-history-filters";
import WorkoutHistorySummary from "@/components/workout-history-summary";
import { getWorkoutHistory } from "@/lib/data/workouts";
import { MUSCLE_GROUPS, MUSCLE_GROUP_LABELS } from "@/lib/muscle-groups";
import { requireAuth } from "@/lib/require-auth";
import { trainingTotals } from "@/lib/training-stats";
import { workoutFields } from "@/lib/workout-validation";

export const metadata = { title: "Workout History" };

type SearchParams = Promise<{
  muscleGroup?: string;
  from?: string;
  to?: string;
}>;

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export default async function WorkoutHistoryPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const muscleGroup = MUSCLE_GROUPS.find(key => key === params.muscleGroup);
  const from = workoutFields.workoutDate.safeParse(params.from).data;
  const to = workoutFields.workoutDate.safeParse(params.to).data;
  const query = new URLSearchParams();
  if (muscleGroup) query.set("muscleGroup", muscleGroup);
  if (from) query.set("from", from);
  if (to) query.set("to", to);
  const session = await requireAuth(query.size ? `/workouts?${query}` : "/workouts");
  if (from && to && from > to) notFound();

  const workouts = await getWorkoutHistory(session.user.id, { muscleGroup, from, to });
  const { days, minutes, average } = trainingTotals(workouts);
  const longest = workouts.reduce((max, w) => Math.max(max, w.durationMinutes), 0);
  const count = `${workouts.length} ${workouts.length === 1 ? "entry" : "entries"}`;
  const duration = `${minutes.toLocaleString("en-PH")} min`;
  const cards = [
    { label: "Training days", value: String(days), detail: count },
    { label: "Training time", value: duration, detail: "Total duration" },
    {
      label: "Daily average",
      value: average === null ? "—" : `${average.toLocaleString("en-PH", { maximumFractionDigits: 1 })} min`,
      detail: "Per training day",
    },
    { label: "Longest session", value: longest ? `${longest} min` : "—", detail: "Single entry" },
  ];

  return (
    <AppShell user={session.user}>
      <div className="space-y-4 sm:space-y-6">
        <header className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand sm:text-xs">Training log</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:mt-3 sm:text-4xl">Workout History</h1>
            <p className="mt-2 hidden text-sm text-muted sm:block">Review and manage your completed sessions.</p>
          </div>
          <InlineNewWorkout />
        </header>

        <WorkoutHistoryFilters
          key={query.toString()}
          initialGroup={muscleGroup ?? ""}
          initialFrom={from ?? ""}
          initialTo={to ?? ""}
        />
        <WorkoutHistorySummary cards={cards} />

        <section className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-5">
            <h2 className="font-semibold">Workout Sessions</h2>
            <p className="text-xs text-muted">{count}</p>
          </div>

          {!workouts.length ? (
            <div className="px-6 py-14 text-center">
              <h3 className="text-lg font-semibold">No sessions found</h3>
              {query.size ? (
                <Link href="/workouts" className="mt-2 inline-block text-sm font-medium underline underline-offset-4">
                  Clear filters
                </Link>
              ) : (
                <p className="mt-2 text-sm text-muted">Use New workout to log your first session.</p>
              )}
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[1fr_8rem_6rem_5rem] gap-4 border-b border-border bg-background/70 px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-muted md:grid">
                <span>Muscle group &amp; notes</span>
                <span>Date</span>
                <span>Duration</span>
                <span className="text-right">Actions</span>
              </div>
              <div className="divide-y divide-border md:max-h-[520px] md:overflow-y-auto md:overscroll-contain">
                {workouts.map(workout => (
                  <article
                    key={workout.id}
                    className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-4 py-4 sm:px-5 md:grid-cols-[minmax(0,1fr)_8rem_6rem_5rem] md:gap-x-4"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold">
                        {workout.muscleGroup ? MUSCLE_GROUP_LABELS[workout.muscleGroup] : "Unassigned"}
                      </h3>
                      {workout.notes && (
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-muted [overflow-wrap:anywhere]">
                          {workout.notes}
                        </p>
                      )}
                    </div>
                    <div className="col-span-2 flex gap-3 text-xs text-muted md:contents md:text-sm md:text-foreground">
                      <time dateTime={workout.workoutDate}>{dateFormat.format(new Date(workout.workoutDate))}</time>
                      <span className="font-semibold tabular-nums">{workout.durationMinutes} min</span>
                    </div>
                    <div className="col-start-2 row-start-1 flex items-center justify-end gap-1 md:col-start-4">
                      <EditWorkoutModal workout={workout} />
                      <DeleteWorkoutButton id={workout.id} />
                    </div>
                  </article>
                ))}
              </div>
              <footer className="flex items-center justify-between gap-3 border-t-2 border-brand/40 px-4 py-4 text-sm sm:px-5">
                <span className="text-muted">{days} training {days === 1 ? "day" : "days"}</span>
                <span className="font-semibold tabular-nums">{duration} total</span>
              </footer>
            </>
          )}
        </section>
      </div>
    </AppShell>
  );
}
