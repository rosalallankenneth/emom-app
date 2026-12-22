"use client";

import { useSyncExternalStore } from "react";
import { getLocalDate } from "@/lib/training-dates";

function subscribeToDayChange(refresh: () => void) {
  const timer = window.setInterval(refresh, 60_000);
  document.addEventListener("visibilitychange", refresh);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", refresh);
  };
}

export function useTrainingDate(serverDate: string) {
  return useSyncExternalStore(subscribeToDayChange, getLocalDate, () => serverDate);
}
