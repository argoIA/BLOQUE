"use client";

import { useState } from "react";
import { SwitchGroup } from "@/components/SwitchGroup";
import { State } from "../State";

export function SwitchGroupPreview() {
  const [view, setView] = useState<"cards" | "table">("cards");
  const [filter, setFilter] = useState<"all" | "pending" | "owed" | "paid">("all");
  const filters = [
    { value: "all" as const, label: "Todos" },
    { value: "pending" as const, label: "Por entregar" },
    { value: "owed" as const, label: "Por cobrar" },
    { value: "paid" as const, label: "Pagados" },
  ];

  return (
    <>
      <State name="text">
        <SwitchGroup label="Ver" value={filter} onChange={setFilter} options={filters} />
      </State>
      <State name="isLabelHidden">
        <SwitchGroup isLabelHidden label="Ver" value={filter} onChange={setFilter} options={filters} />
      </State>
      <State name="icon">
        <SwitchGroup
          label="Vista"
          value={view}
          onChange={setView}
          options={[
            {
              value: "cards",
              label: "Tarjetas",
              hint: "Tarjetas: cada producto en su cuadro, con todos sus datos.",
              icon: "cards",
            },
            {
              value: "table",
              label: "Tabla",
              hint: "Tabla: una fila por producto, para comparar precios.",
              icon: "table",
            },
          ]}
        />
      </State>
    </>
  );
}
