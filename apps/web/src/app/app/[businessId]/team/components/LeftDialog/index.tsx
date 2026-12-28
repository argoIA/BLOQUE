import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";

export function LeftDialog({ businessName, onClose }: { businessName: string; onClose: () => void }) {
  return (
    <Dialog
      title="Te diste de baja"
      onClose={onClose}
      footer={
        <Button onClick={onClose} className="sm:w-auto sm:px-7">
          Entendido
        </Button>
      }
    >
      <p className="mt-2 text-base/6 wrap-anywhere">
        Ya no tienes acceso a {businessName}. Para volver, pide a un dueño que te invite.
      </p>
    </Dialog>
  );
}
