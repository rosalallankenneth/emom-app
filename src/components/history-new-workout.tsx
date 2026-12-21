"use client";

import { useAppToast } from "./app-shell";
import NewWorkoutModal from "./new-workout-modal";

export default function HistoryNewWorkout() {
  const { showToast } = useAppToast();
  return <NewWorkoutModal inline onSaved={showToast} />;
}
