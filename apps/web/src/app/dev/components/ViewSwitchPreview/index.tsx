"use client";

import { useState } from "react";
import { ViewSwitch } from "@/components/ViewSwitch";
import { State } from "../State";

export function ViewSwitchPreview() {
  const [view, setView] = useState<"cards" | "table">("cards");

  return (
    <State name="default">
      <ViewSwitch
        label="Vista"
        value={view}
        onChange={setView}
        views={[
          {
            value: "cards",
            label: "Tarjetas",
            hint: "Tarjetas: cada producto en su cuadro, con todos sus datos.",
            icon: "cards",
          },
          { value: "table", label: "Tabla", hint: "Tabla: una fila por producto, para comparar precios.", icon: "table" },
        ]}
      />
    </State>
  );
}
