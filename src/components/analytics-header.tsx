import { ANALYSIS_PERIODS, type AnalysisPeriod } from "@/lib/training-analytics";

export default function AnalyticsHeader({ title, period, onChange }: {
  title: string;
  period: AnalysisPeriod;
  onChange: (period: AnalysisPeriod) => void;
}) {
  return (
    <header className="space-y-4 sm:flex sm:items-center sm:justify-between sm:gap-4 sm:space-y-0">
      <h1 className="page-title">{title}</h1>
      <div role="group" aria-label="Analysis period" className="grid grid-cols-4 rounded-xl border border-border bg-surface p-1 sm:w-[52%] sm:max-w-md">
        {ANALYSIS_PERIODS.map(({ days, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={period === days}
            onClick={() => onChange(days)}
            className={`min-h-10 rounded-lg transition-colors ${period === days
              ? "bg-brand/15 text-brand" : "text-muted hover:text-foreground"}`}
          >
            <span className="text-xs font-semibold min-[360px]:text-sm">{label}</span>
          </button>
        ))}
      </div>
    </header>
  );
}
