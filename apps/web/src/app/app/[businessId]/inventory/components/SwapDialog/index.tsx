import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { namesIn } from "../../namesIn";
import type { Load } from "../../load";

type SwapDialogProps = {
  load: Load;
  next: string;
  onKeep: () => void;
  onMove: () => void;
  onRestart: () => void;
  onClose: () => void;
};

export function SwapDialog({ load, next, onKeep, onMove, onRestart, onClose }: SwapDialogProps) {
  const { supplier, withoutSupplier } = load;

  return (
    <Dialog
      title="Tienes una carga sin guardar"
      onClose={onClose}
      footer={
        <div className="flex w-full flex-col gap-4">
          <Button onClick={onKeep}>{withoutSupplier ? "Seguir con esa carga" : `Seguir con ${supplier}`}</Button>
          <Button variant="secondary" size="lg" onClick={onMove}>
            {next ? `Pasarla a ${next}` : "Dejarla sin proveedor"}
          </Button>
          <Button variant="secondary" size="lg" onClick={onRestart}>
            Descartar y empezar otra
          </Button>
        </div>
      }
    >
      <p className="mt-4 text-lg/[26px]">
        {withoutSupplier ? "La carga sin proveedor" : `La carga de ${supplier}`} lleva {namesIn(load)}.
      </p>
      <p className="mt-2 text-base/6 text-content-muted">Si empiezas otra, se pierde lo que escribiste.</p>
    </Dialog>
  );
}
