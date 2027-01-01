"use client";

import { useState } from "react";
import { FilterSwitch } from "@/components/FilterSwitch";
import { State } from "../State";

const options = [
  { value: "all" as const, label: "Todos" },
  { value: "pending" as const, label: "Por entregar" },
  { value: "owed" as const, label: "Por cobrar" },
];

export function FilterSwitchPreview() {
  const [filter, setFilter] = useState<"all" | "pending" | "owed">("all");

  return (
    <>
      <State name="default">
        <FilterSwitch label="Ver" options={options} value={filter} onChange={setFilter} />
      </State>
      <State name="isLabelHidden">
        <FilterSwitch isLabelHidden label="Ver" options={options} value={filter} onChange={setFilter} />
      </State>
    </>
  );
}
