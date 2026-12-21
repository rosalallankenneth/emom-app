"use client";

import { Button, Modal, useOverlayState } from "@heroui/react";
import { Pencil } from "lucide-react";
import type { HistoryWorkout } from "@/lib/data/workouts";
import { MUSCLE_GROUP_LABELS } from "@/lib/muscle-groups";
import { useAppToast } from "./app-shell";
import WorkoutForm from "./workout-form";

export default function EditWorkoutModal({ workout }: { workout: HistoryWorkout }) {
  const modal = useOverlayState({ defaultOpen: false });
  const { showToast } = useAppToast();
  const label = workout.muscleGroup ? MUSCLE_GROUP_LABELS[workout.muscleGroup] : "unassigned";

  return (
    <Modal state={modal}>
      <Button
        isIconOnly
        variant="ghost"
        size="sm"
        aria-label={`Edit ${label} workout on ${workout.workoutDate}`}
        onPress={modal.open}
        className="size-9 min-w-9 rounded-xl text-muted hover:bg-background hover:text-foreground"
      >
        <Pencil size={16} aria-hidden="true" />
      </Button>
      <Modal.Backdrop variant="blur" isDismissable>
        <Modal.Container size="lg" className="max-h-[85dvh]">
          <Modal.Dialog aria-label="Edit workout" className="flex max-h-[85dvh] flex-col overflow-hidden p-0">
            <Modal.Header className="shrink-0 border-b border-border py-4 pl-4 pr-12 sm:pl-6">
              <div>
                <Modal.Heading className="text-xl font-semibold">Edit workout</Modal.Heading>
                <p className="mt-1 hidden text-sm text-muted sm:block">Update the details of your session.</p>
              </div>
              <Modal.CloseTrigger />
            </Modal.Header>
            <Modal.Body className="mx-0 flex min-h-0 flex-1 flex-col overflow-hidden p-0 text-foreground">
              {modal.isOpen && (
                <WorkoutForm
                  workout={workout}
                  onCancel={modal.close}
                  onSuccess={message => {
                    modal.close();
                    showToast(message);
                  }}
                />
              )}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
