"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";

import DatePickerField from "@/components/date-picker-field";
import { MUSCLE_GROUPS, MUSCLE_GROUP_LABELS } from "@/lib/muscle-groups";

type Props = {
  initialGroup: string;
  initialFrom: string;
  initialTo: string;
};

export default function WorkoutHistoryFilters({
  initialGroup,
  initialFrom,
  initialTo,
}: Props) {
  const router = useRouter();
  const [group, setGroup] = useState(initialGroup);
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [datesOpen, setDatesOpen] = useState(Boolean(initialFrom || initialTo));

  return (
    <form
      action="/workouts"
      method="GET"
      className="grid grid-cols-2 items-end gap-2 rounded-2xl border border-border bg-surface p-3 sm:gap-4 sm:p-4 xl:grid-cols-4"
    >
      <div className="col-span-2 flex min-w-0 items-end gap-2 xl:col-span-1">
        <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs font-medium sm:gap-2 sm:text-sm">
          <span className="sr-only sm:not-sr-only">Muscle group</span>
          <select
            name="muscleGroup"
            value={group}
            onChange={(event) => {
              const next = event.target.value;
              setGroup(next);
              if (!datesOpen && window.matchMedia("(width < 40rem)").matches) {
                const query = new URLSearchParams();
                if (next) query.set("muscleGroup", next);
                if (from) query.set("from", from);
                if (to) query.set("to", to);
                router.push(query.size ? `/workouts?${query}` : "/workouts");
              }
            }}
            className="h-11 w-full rounded-xl border border-border bg-background px-2 text-sm!"
          >
            <option value="">All muscle groups</option>
            {MUSCLE_GROUPS.map((key) => (
              <option key={key} value={key}>
                {MUSCLE_GROUP_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          aria-expanded={datesOpen}
          onClick={() => {
            if (datesOpen) {
              setGroup(initialGroup);
              setFrom(initialFrom);
              setTo(initialTo);
            }
            setDatesOpen(!datesOpen);
          }}
          className="flex h-11 items-center gap-1.5 rounded-xl border border-border bg-background px-3 sm:hidden"
        >
          <CalendarDays size={16} aria-hidden />
          <span className="text-xs">{from || to ? "Dates •" : "Dates"}</span>
        </button>
      </div>

      <div className={`min-w-0 space-y-1.5 sm:block sm:space-y-2 ${datesOpen ? "" : "hidden"}`}>
        <label className="block text-xs font-medium sm:text-sm">
          From
        </label>

        <DatePickerField
          name="from"
          maxValue={to || undefined}
          value={from}
          onChange={setFrom}
        />
      </div>

      <div className={`min-w-0 space-y-1.5 sm:block sm:space-y-2 ${datesOpen ? "" : "hidden"}`}>
        <label className="block text-xs font-medium sm:text-sm">
          To
        </label>

        <DatePickerField
          name="to"
          minValue={from || undefined}
          value={to}
          onChange={setTo}
        />
      </div>

      <div className={`col-span-2 gap-2 sm:flex xl:col-span-1 ${datesOpen ? "flex" : "hidden"}`}>
        <button
          type="submit"
          className="h-11 flex-1 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-foreground"
        >
          Apply filters
        </button>

        <button
          type="button"
          onClick={() => {
            setGroup("");
            setFrom("");
            setTo("");
            setDatesOpen(false);
            router.push("/workouts");
          }}
          className="flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm font-medium"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
