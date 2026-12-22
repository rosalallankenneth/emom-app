import { useState } from "react";
import type { TrendPoint } from "@/lib/training-analytics";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const shortMonth = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export default function PeriodActivity({ points, monthly }: { points: TrendPoint[]; monthly: boolean }) {
  const [index, setIndex] = useState<number | null>(null);
  const format = monthly ? shortMonth : shortDate;
  const peak = Math.max(1, ...points.map(point => point.minutes));
  const active = index === null ? null : points[index];
  const caption = active
    ? `${format.format(new Date(active.start))} · ${active.minutes} min`
    : monthly ? "Monthly minutes" : "Daily minutes";

  if (!points.length) return <p className="mt-4 px-4 text-sm text-muted">No training logged in this period.</p>;

  return (
    <div className="mt-4 px-3.5 sm:px-6">
      <div
        role="group"
        aria-label={monthly ? "Training by month" : "Training by date"}
        className="flex h-[76px] border-b border-border"
        onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setIndex(null); }}
      >
        {points.map(({ start, minutes }, i) => (
          <button
            key={start}
            type="button"
            className="flex min-w-0 flex-1 items-end justify-center px-px sm:px-0.5"
            aria-label={`${format.format(new Date(start))}, ${minutes} min`}
            tabIndex={i === (active ? index : points.length - 1) ? 0 : -1}
            onClick={() => setIndex(i)}
            onFocus={() => setIndex(i)}
            onKeyDown={event => {
              const target = event.key === "ArrowLeft" ? event.currentTarget.previousElementSibling
                : event.key === "ArrowRight" ? event.currentTarget.nextElementSibling : null;
              if (target instanceof HTMLButtonElement) {
                event.preventDefault();
                target.focus();
              }
              if (event.key === "Escape") setIndex(null);
            }}
          >
            <span
              style={{ height: minutes ? Math.max(5, 76 * minutes / peak) : 3 }}
              className={`w-full max-w-14 rounded-t-[4px] transition-opacity ${!minutes ? "bg-muted/45" : "bg-brand"} ${active && index !== i ? "opacity-40" : ""}`}
            />
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-1 text-xs text-muted tabular-nums">
        <span>{format.format(new Date(points[0].start))}</span>
        <span className={active ? "font-semibold text-foreground" : ""}>{caption}</span>
        <span>{points.length > 1 && format.format(new Date(points[points.length - 1].start))}</span>
      </div>
    </div>
  );
}
