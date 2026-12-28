"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { State } from "../State";

export function DialogPreview() {
  const [open, setOpen] = useState<"default" | "wide" | null>(null);
  const close = () => setOpen(null);

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {(["default", "wide"] as const).map((name) => (
        <State key={name} name={name}>
          <Button variant="secondary" onClick={() => setOpen(name)}>
            Abrir
          </Button>
        </State>
      ))}
      {open && (
        <Dialog
          title="¿Cancelar esta invitación?"
          wide={open === "wide"}
          onClose={close}
          footer={
            <Button onClick={close} className="sm:w-auto sm:px-7">
              Entendido
            </Button>
          }
        >
          <p className="mt-2 text-base/6">En el teléfono sube desde abajo; el ancho ocupa toda la pantalla.</p>
        </Dialog>
      )}
    </div>
  );
}
