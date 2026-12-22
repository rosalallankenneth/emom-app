import { ANALYSIS_PERIODS, type AnalysisPeriod } from "@/lib/training-analytics";
import InlineNewWorkout from "./inline-new-workout";

export default function AnalyticsHeader({ title, period, onChange }: {
  title: string;
  period: AnalysisPeriod;
  onChange: (period: AnalysisPeriod) => void;
}) {
  return (
    <header className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand sm:text-xs">Analytics</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:mt-3 sm:text-4xl">{title}</h1>
        </div>
        <InlineNewWorkout />
      </div>
      <div role="group" aria-label="Analysis period" className="grid grid-cols-4 rounded-xl border border-border bg-surface p-1 sm:max-w-md">
        {ANALYSIS_PERIODS.map(({ days, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={period === days}
            onClick={() => onChange(days)}
            className={`min-h-10 rounded-lg transition-colors ${period === days
              ? "bg-foreground text-background" : "text-muted hover:text-foreground"}`}
          >
            <span className="text-xs font-semibold sm:text-sm">{label}</span>
          </button>
        ))}
      </div>
    </header>
  );
}
