"use client";

import { useState } from "react";
import { CellField } from "@/components/CellField";
import { State } from "../State";

export function CellFieldPreview() {
  const [packages, setPackages] = useState("10");
  const [price, setPrice] = useState("42,00");

  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <State name="con título">
        <CellField
          label="Sacos de ajo criollo"
          caption="Sacos"
          value={packages}
          onChange={(event) => setPackages(event.target.value)}
        />
      </State>
      <State name="en tabla, con signo">
        <CellField
          label="Precio por saco, en dólares"
          sign="$"
          align="end"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </State>
      <State name="error">
        <CellField label="Precio por saco, en bolívares" sign="Bs" invalid defaultValue="0" />
      </State>
    </div>
  );
}
