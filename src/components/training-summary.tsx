import { CalendarDays, Clock3, Timer } from "lucide-react";
import type { trainingTotals } from "@/lib/training-stats";

const numberFormat = new Intl.NumberFormat("en-PH", { maximumFractionDigits: 1 });

export default function TrainingSummary({ days, minutes, average }: ReturnType<typeof trainingTotals>) {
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
