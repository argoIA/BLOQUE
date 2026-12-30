import { useState } from "react";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { InlineMessage } from "@/components/InlineMessage";

type SignOutDialogProps = { unsent: number; onClose: () => void; onLeave: () => Promise<boolean> };

export function SignOutDialog({ unsent, onClose, onLeave }: SignOutDialogProps) {
  const [isLeaving, setIsLeaving] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const what = unsent === 1 ? "un cambio sin guardar" : `${unsent} cambios sin guardar`;

  async function leave() {
    setIsLeaving(true);
    setHasFailed(false);
    if (await onLeave()) return;
    setIsLeaving(false);
    setHasFailed(true);
  }

  return (
    <Dialog
      title="¿Cerrar sesión?"
      onClose={onClose}
      busy={isLeaving}
      alert={
        hasFailed && (
          <InlineMessage tone="error" title="No pudimos cerrar la sesión.">
            Tus cambios siguen aquí. Revisa tu conexión e inténtalo otra vez.
          </InlineMessage>
        )
      }
      footer={
        <>
          <Button onClick={onClose} disabled={isLeaving} className="sm:w-auto sm:px-6">
            Seguir en Bloque
          </Button>
          <Button variant="danger" size="lg" loading={isLeaving} onClick={leave} className="sm:w-auto sm:px-6">
            {isLeaving ? "Cerrando…" : `Cerrar y ${unsent === 1 ? "perderlo" : "perderlos"}`}
          </Button>
        </>
      }
    >
      <p className="mt-4 text-base/6 font-semibold">Tienes {what} en este dispositivo.</p>
      <p className="mt-2 text-base/6 text-content-muted">
        Si cierras sesión ahora, se {unsent === 1 ? "pierde" : "pierden"}.
      </p>
    </Dialog>
  );
}
