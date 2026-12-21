"use server";

import { revalidatePath } from "next/cache";
import { removeWorkout, saveWorkout } from "@/lib/data/workouts";
import { requireAuth } from "@/lib/require-auth";
import { muscleWorkoutSchema } from "@/lib/workout-validation";

export type WorkoutFormState = {
  success: boolean;
  message: string;
};

function refreshWorkouts() {
  for (const path of ["/", "/workouts", "/exercises", "/insights"]) {
    revalidatePath(path);
  }
}

export async function submitWorkout(
  editId: string | null,
  _previousState: WorkoutFormState,
  formData: FormData,
): Promise<WorkoutFormState> {
  const { user } = await requireAuth(editId === null ? "/" : "/workouts");
  if (editId !== null && (typeof editId !== "string" || !editId.trim())) {
    return { success: false, message: "Invalid workout ID." };
  }
  const parsed = muscleWorkoutSchema.safeParse({
    muscleGroup: formData.get("muscleGroup"),
    workoutDate: formData.get("workoutDate"),
    durationMinutes: formData.get("durationMinutes"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) {
    return { success: false, message: parsed.error.issues[0].message };
  }

  try {
    if (!await saveWorkout(user.id, parsed.data, editId ?? undefined)) {
      return { success: false, message: "This workout is no longer available." };
    }
  } catch {
    return { success: false, message: "Unable to save this workout. Please try again." };
  }

  refreshWorkouts();
  return {
    success: true,
    message: editId ? "Workout updated successfully." : "Workout saved successfully.",
  };
}

export async function deleteWorkout(formData: FormData) {
  const { user } = await requireAuth("/workouts");
  const id = formData.get("id");
  if (typeof id !== "string" || !id.trim() || !await removeWorkout(user.id, id)) {
    throw new Error("Workout not found.");
  }
  refreshWorkouts();
}
