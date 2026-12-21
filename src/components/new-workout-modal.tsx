
"use client";

import { Button, Modal, useOverlayState } from "@heroui/react";
import { Dumbbell, Plus } from "lucide-react";

import WorkoutForm from "@/components/workout-form";

type NewWorkoutModalProps = {
  onSaved?: (message: string) => void;
  inline?: boolean;
};

export default function NewWorkoutModal({
  onSaved,
  inline = false,
}: NewWorkoutModalProps) {
  const modalState = useOverlayState({ defaultOpen: false });

  return (
    <Modal state={modalState}>
      <Button
        onPress={modalState.open}
        variant="primary"
        aria-label="New workout"
        className={inline
          ? "flex size-11 min-w-11 shrink-0 items-center justify-center rounded-xl p-0 sm:w-auto sm:gap-2 sm:px-4"
          : "fixed bottom-6 right-6 z-40 flex size-14 min-w-14 items-center justify-center rounded-full p-0 shadow-lg sm:bottom-8 sm:right-8 sm:h-14 sm:w-auto sm:min-w-0 sm:gap-3 sm:rounded-2xl sm:px-7"}
      >
        {inline ? <Plus size={22} aria-hidden /> : <Dumbbell size={24} strokeWidth={1.8} aria-hidden />}
        <span className="hidden sm:inline font-bold">New workout</span>
      </Button>

      <Modal.Backdrop variant="blur" isDismissable>
        <Modal.Container size="lg" className="max-h-[85dvh]">
          <Modal.Dialog
            aria-label="Log a workout"
            className="flex max-h-[85dvh] flex-col overflow-hidden p-0"
          >
            {({ close }) => (
              <>
                <Modal.Header className="shrink-0 border-b border-border py-4 pl-4 pr-12 sm:pl-6">
                  <div>
                    <Modal.Heading className="text-xl font-semibold">
                      Log a workout
                    </Modal.Heading>
                    <p className="mt-1 hidden text-sm text-muted sm:block">
                      Record the session you just completed.
                    </p>
                  </div>

                  <Modal.CloseTrigger />
                </Modal.Header>

                <Modal.Body className="mx-0 flex min-h-0 flex-1 flex-col overflow-hidden p-0 text-foreground">
                  {modalState.isOpen && (
                    <WorkoutForm
                      onCancel={close}
                      onSuccess={(message) => {
                        close();
                        onSaved?.(message);
                      }}
                    />
                  )}
                </Modal.Body>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
