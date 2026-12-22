import { useId } from "react";
import {
  Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { TrendPoint } from "@/lib/training-analytics";

const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function TrainingChart({ points, metric, bars = false, monthly = false }: {
  points: TrendPoint[];
  metric: "minutes" | "days";
  bars?: boolean;
  monthly?: boolean;
}) {
  const gradient = useId();
  const color = metric === "minutes" ? "var(--accent)" : "var(--days)";
  const label = metric === "minutes" ? "Minutes" : "Training days";
  const date = monthly || points.length > 52 ? month : short;
  const ticks = { fill: "var(--muted)", fontSize: 11 };

  return (
    <div className={bars ? "h-48 sm:h-56" : "h-32 sm:h-44"}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart data={points} margin={{ left: 0, right: 6, top: 8, bottom: 0 }} aria-label={label}>
          <defs>
            <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.36} />
              <stop offset="100%" stopColor={color} stopOpacity={0.01} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="var(--border)" vertical={false} strokeDasharray="3 4" />
          <XAxis
            dataKey="start" tick={ticks} tickLine={false} axisLine={false}
            tickFormatter={key => date.format(new Date(key))}
            minTickGap={16} interval="preserveStartEnd" tickMargin={9}
          />
          <YAxis
            width={36} tick={ticks} axisLine={false} tickLine={false}
            allowDecimals={false} tickCount={4}
          />
          <Tooltip
            cursor={{ stroke: "var(--muted)", fill: "var(--border)", opacity: 0.5 }}
            content={({ payload }) => {
              const point: TrendPoint | undefined = payload?.[0]?.payload;
              if (!point) return null;
              return (
                <div className="rounded-xl border border-border bg-surface px-3 py-2 text-xs shadow-lg">
                  <p className="text-muted">
                    {point.start !== point.end && short.format(new Date(point.start)) + " – "}
                    {full.format(new Date(point.end))}
                  </p>
                  <p className="mt-1 font-semibold">
                    {point.minutes} min · {point.days} {point.days === 1 ? "day" : "days"}
                  </p>
                </div>
              );
            }}
          />
          {bars ? (
            <Bar dataKey={metric} name={label} fill={color} radius={[5, 5, 0, 0]} maxBarSize={42} isAnimationActive={false} />
          ) : (
            <Area
              type="monotone" dataKey={metric} name={label} stroke={color} strokeWidth={2.5}
              fill={`url(#${gradient})`} dot={points.length <= 14 && { r: 3, fill: color }}
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
