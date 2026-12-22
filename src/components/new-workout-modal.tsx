
"use client";

import { Button, Modal, useOverlayState } from "@heroui/react";
import { Plus } from "lucide-react";

import WorkoutForm from "@/components/workout-form";

type NewWorkoutModalProps = {
  onSaved?: (message: string) => void;
};

export default function NewWorkoutModal({
  onSaved,
}: NewWorkoutModalProps) {
  const modalState = useOverlayState({ defaultOpen: false });

  return (
    <Modal state={modalState}>
      <Button
        onPress={modalState.open}
        variant="primary"
        aria-label="New workout"
        className="flex size-11 min-w-11 shrink-0 items-center justify-center rounded-xl p-0 sm:w-auto sm:gap-2 sm:px-4"
      >
        <Plus size={22} aria-hidden />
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
