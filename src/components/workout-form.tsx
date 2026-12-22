"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { ChevronDown } from "lucide-react";
import { submitWorkout } from "@/actions/workouts";
import type { HistoryWorkout } from "@/lib/data/workouts";
import {
  MAIN_MUSCLE_GROUPS, MINOR_MUSCLE_GROUPS, MUSCLE_GROUP_LABELS, type MuscleGroup,
} from "@/lib/muscle-groups";
import { DURATION_OPTIONS, MAX_NOTE_LENGTH, MIN_DURATION } from "@/lib/workout-limits";
import { getLocalDate } from "@/lib/training-dates";
import DatePickerField from "./date-picker-field";

type Props = {
  workout?: HistoryWorkout;
  onSuccess: (message: string) => void;
  onCancel: () => void;
};

export default function WorkoutForm({ workout, onSuccess, onCancel }: Props) {
  const [state, action, pending] = useActionState(
    submitWorkout.bind(null, workout?.id ?? null),
    { success: false, message: "" },
  );
  const [group, setGroup] = useState<MuscleGroup | null>(
    workout ? workout.muscleGroup : MAIN_MUSCLE_GROUPS[0],
  );
  const [expanded, setExpanded] = useState(() =>
    MINOR_MUSCLE_GROUPS.some(key => key === group),
  );
  const [date, setDate] = useState(() => workout?.workoutDate ?? getLocalDate());
  const [duration, setDuration] = useState(workout?.durationMinutes ?? MIN_DURATION);
  const [notes, setNotes] = useState(workout?.notes ?? "");
  const moreId = useId();
  const successRef = useRef(onSuccess);

  useEffect(() => {
    successRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    if (state.success) successRef.current(state.message);
  }, [state]);

  function option(key: MuscleGroup) {
    return (
      <label key={key} className="min-w-0 flex-[1_0_28%] cursor-pointer sm:flex-1">
        <input
          type="radio"
          name="muscleGroup"
          className="peer sr-only"
          value={key}
          checked={group === key}
          onChange={() => setGroup(key)}
          required
        />
        <span className="flex min-h-11 items-center justify-center rounded-xl border border-border bg-background px-1 py-2 text-center text-xs font-medium transition-colors hover:border-brand/70 peer-checked:border-brand/60 peer-checked:bg-brand/15 peer-checked:font-semibold peer-checked:text-brand peer-focus-visible:ring-2 peer-focus-visible:ring-foreground peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface">
          {MUSCLE_GROUP_LABELS[key]}
        </span>
      </label>
    );
  }

  const selectedMinor = MINOR_MUSCLE_GROUPS.find(key => key === group);
  return (
    <form action={action} className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 pb-4 pt-1 sm:px-6">
        <fieldset className="min-w-0">
          <legend className="sr-only">Muscle group</legend>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span aria-hidden="true" className="text-sm font-medium">Muscle group</span>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={moreId}
              onClick={() => setExpanded(open => !open)}
              className="flex min-h-10 items-center gap-1 rounded-lg px-1 text-muted hover:text-foreground"
            >
              <span className="text-xs font-medium">
                {expanded ? "Fewer groups" : "More groups"}
              </span>
              <ChevronDown size={15} className={expanded ? "rotate-180" : ""} aria-hidden />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">{MAIN_MUSCLE_GROUPS.map(option)}</div>
          <div id={moreId} hidden={!expanded && !selectedMinor} className="mt-2">
            <div className="flex flex-wrap gap-2">
              {expanded ? MINOR_MUSCLE_GROUPS.map(option) : selectedMinor && option(selectedMinor)}
            </div>
          </div>
          {(expanded || group === "MULTIPLE") && (
            <p className="mt-2 text-xs leading-5 text-muted">
              Choose Multiple for a mixed or full-body session, such as a circuit.
            </p>
          )}
        </fieldset>

        <div className="grid grid-cols-[1.1fr_1fr] gap-2 sm:grid-cols-2 sm:gap-4">
          <div className="min-w-0 space-y-2">
            <p className="text-sm font-medium">Workout date</p>
            <DatePickerField name="workoutDate" value={date} onChange={setDate} required />
          </div>
          <label className="block min-w-0 text-sm font-medium">
            Duration
            <select
              name="durationMinutes"
              value={duration}
              onChange={event => setDuration(Number(event.target.value))}
              className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-1 text-xs! focus:border-brand min-[380px]:px-2 min-[380px]:text-sm! sm:px-3"
              required
            >
              {DURATION_OPTIONS.map(minutes => (
                <option key={minutes} value={minutes}>{minutes} minutes</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm font-medium">
          Notes <span className="font-normal text-muted">(optional)</span>
          <textarea
            name="notes"
            value={notes}
            onChange={event => setNotes(event.target.value)}
            maxLength={MAX_NOTE_LENGTH}
            rows={3}
            placeholder="Exercises, sets or anything you want to remember…"
            className="mt-2 block w-full text-base resize-y rounded-xl border border-border bg-background px-3 py-3 font-normal placeholder:text-muted focus:border-brand"
          />
        </label>
        {state.message && !state.success && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            {state.message}
          </p>
        )}
      </div>
      <div className="grid shrink-0 grid-cols-[1fr_1.6fr] gap-3 sm:flex sm:justify-end border-t border-border px-4 py-4 sm:px-6">
        <Button type="button" className="h-12 w-full rounded-xl sm:w-auto font-semibold" variant="outline" onPress={onCancel} isDisabled={pending}>
          Cancel
        </Button>
        <Button type="submit" className="h-12 w-full rounded-xl sm:w-auto bg-brand font-semibold text-brand-foreground" variant="primary" isPending={pending} isDisabled={pending || !group || !date}>
          {workout ? "Save changes" : "Save workout"}
        </Button>
      </div>
    </form>
  );
}
