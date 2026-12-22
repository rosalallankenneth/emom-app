
"use client";

import { Button, Modal, useOverlayState } from "@heroui/react";
import { Plus } from "lucide-react";

import WorkoutForm from "@/components/workout-form";

type NewWorkoutModalProps = {
  mobile?: boolean;
  onSaved?: (message: string) => void;
};

export default function NewWorkoutModal({
  onSaved, mobile = false,
}: NewWorkoutModalProps) {
  const modalState = useOverlayState({ defaultOpen: false });

  return (
    <Modal state={modalState}>
      <Button
        onPress={modalState.open}
        variant="primary"
        aria-label="New workout"
        isIconOnly={mobile}
        className={mobile ? "size-[50px] min-w-0 rounded-full bg-brand p-0 text-brand-foreground" : "h-11 gap-2 rounded-xl bg-brand px-5 text-brand-foreground"}
      >
        <Plus size={mobile ? 26 : 20} aria-hidden />
        {!mobile && <span className="font-bold">New workout</span>}
      </Button>

      <Modal.Backdrop variant="blur" isDismissable>
        <Modal.Container size="lg" className="sheet">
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
