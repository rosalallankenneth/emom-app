import type { ReactNode } from "react";
import type { trainingTotals } from "@/lib/training-stats";

const numberFormat = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 1 });

export default function TrainingSummary({ days, minutes, average, children }:
  ReturnType<typeof trainingTotals> & { children?: ReactNode }) {
  const stats = [
    { label: "Training time", short: "Time", value: numberFormat.format(minutes), unit: "min", color: "text-brand" },
    { label: "Training days", short: "Days", value: numberFormat.format(days), color: "text-days" },
    { label: "Avg. per day", short: "Avg. / day", value: average === null ? "—" : numberFormat.format(average), unit: average === null ? "" : "min" },
  ];
  return (
    <div className="rounded-2xl border border-border bg-surface py-4 sm:py-5">
      <dl className="grid grid-cols-3 divide-x divide-border" aria-label="Training totals">
        {stats.map(({ label, short, value, unit, color }) => (
          <div key={label} className="min-w-0 px-2.5 min-[410px]:px-4 sm:px-6">
            <dt className="text-xs font-medium text-muted sm:text-sm">
              <span className="min-[370px]:hidden" aria-hidden>{short}</span>
              <span className="sr-only min-[370px]:not-sr-only">{label}</span>
            </dt>
            <dd className={`mt-1 flex flex-wrap items-baseline gap-x-1 text-xl font-bold leading-tight tracking-tight tabular-nums min-[375px]:text-2xl sm:text-3xl ${color ?? ""}`}>
              {value}
              {unit && <span className="text-xs font-medium tracking-normal text-muted sm:text-sm">{unit}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </div>
  );
}
