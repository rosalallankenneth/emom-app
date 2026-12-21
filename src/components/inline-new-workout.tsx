"use client";

import { useAppToast } from "./app-shell";
import NewWorkoutModal from "./new-workout-modal";

export default function InlineNewWorkout() {
  const { showToast } = useAppToast();
  return <NewWorkoutModal inline onSaved={showToast} />;
}
