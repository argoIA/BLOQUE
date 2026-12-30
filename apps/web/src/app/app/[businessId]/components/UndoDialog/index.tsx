import { useState } from "react";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { InlineMessage } from "@/components/InlineMessage";
import { Lines } from "@/components/Lines";
import type { Undo } from "../../notice";
import { undoChange } from "../../undoChange";
import { useAction } from "../../useAction";

type UndoDialogProps = {
  businessId: string;
  undo: Undo;
  onClose: () => void;
  onUndone: () => void;
  onOutdated: () => void;
};

export function UndoDialog({ businessId, undo, onClose, onUndone, onOutdated }: UndoDialogProps) {
  const [refused, setRefused] = useState(false);
  const { run, failed, pending } = useAction({ onOutdated, onRefused: () => setRefused(true) });
  const { noun, effect, isNew } = undo;

  return (
    <Dialog
      title={`¿Deshacer ${noun === "cambio" ? "este" : "esta"} ${noun}?`}
      onClose={onClose}
      busy={pending}
      alert={
        (failed || refused) && (
          <InlineMessage tone="error" title={refused ? "Ya no se puede deshacer." : "No pudimos deshacerlo."}>
            {refused ? "Otro cambio posterior depende de este." : "Revisa tu conexión e inténtalo otra vez."}
          </InlineMessage>
        )
      }
      footer={
        <>
          <Button
            variant={isNew ? "danger" : "primary"}
            loading={pending}
            onClick={() => run(() => undoChange(businessId, undo.target), onUndone)}
            className="sm:w-auto sm:px-6"
          >
            {pending ? "Deshaciendo…" : failed ? "Reintentar" : `Deshacer ${noun}`}
          </Button>
          <Button variant="secondary" size="lg" disabled={pending} onClick={onClose} className="sm:w-auto sm:px-6">
            Volver sin deshacer
          </Button>
        </>
      }
    >
      {effect && <p className="mt-4 text-lg/[26px]"><Lines text={effect} /></p>}
      <p className="mt-2 text-base/6 text-content-muted">
        {isNew
          ? `La ${noun} se borra y tendrás que escribirla de nuevo si la necesitas.`
          : "Todo quedará como estaba antes."}
      </p>
    </Dialog>
  );
}
