"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

type SummaryCard = {
  label: string;
  value: string;
  detail: string;
};

export default function WorkoutHistorySummary({
  cards,
}: {
  cards: SummaryCard[];
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section aria-label="Workout statistics">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="workout-history-summary-cards"
        onClick={() => setIsOpen((open) => !open)}
        className="mb-2 flex w-full items-center justify-between gap-2 rounded-xl border border-border bg-surface px-3 py-3 text-left sm:hidden"
      >
        <span className="text-sm font-semibold">Workout summary</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id="workout-history-summary-cards"
        className={isOpen ? "block" : "hidden sm:block"}
      >
        <div className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-surface sm:grid-cols-4">
          {cards.map((card) => (
            <article
              key={card.label}
              className="min-w-0 px-4 py-3 even:border-l even:border-border sm:border-l sm:border-border sm:first:border-l-0"
            >
              <p className="text-xs font-medium leading-4 text-muted">
                {card.label}
              </p>
              <p
                className="mt-1.5 break-words text-xl font-bold leading-6 tracking-tight tabular-nums"
                title={card.value}
              >
                {card.value}
              </p>
              <p className="mt-1 truncate text-xs leading-4 text-muted">
                {card.detail}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
