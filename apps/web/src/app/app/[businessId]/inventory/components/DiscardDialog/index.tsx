import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import type { Load } from "../../load";
import { namesIn } from "../../namesIn";

type DiscardDialogProps = { load: Load; onDiscard: () => void; onClose: () => void };

export function DiscardDialog({ load, onDiscard, onClose }: DiscardDialogProps) {
  const names = namesIn(load);

  return (
    <Dialog
      title="¿Descartar esta carga?"
      onClose={onClose}
      footer={
        <>
          <Button variant="danger" onClick={onDiscard} className="sm:w-auto sm:px-6">
            Descartar carga
          </Button>
          <Button variant="secondary" size="lg" onClick={onClose} className="sm:w-auto sm:px-6">
            Volver a la carga
          </Button>
        </>
      }
    >
      <p className="mt-4 text-lg/[26px]">
        {names ? `Se pierde lo que escribiste de ${names}.` : "Se pierde lo que escribiste."}
      </p>
      <p className="mt-2 text-base/6 text-content-muted">Tu inventario no cambia.</p>
    </Dialog>
  );
}
