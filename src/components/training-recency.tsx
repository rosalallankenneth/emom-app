import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MUSCLE_GROUP_LABELS } from "@/lib/muscle-groups";
import type { groupRecency } from "@/lib/training-stats";

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

export default function TrainingRecency({ recency }: { recency: ReturnType<typeof groupRecency> }) {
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
