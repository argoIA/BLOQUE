"use client";

import { useState } from "react";
import { DecimalField } from "@/components/DecimalField";
import { parseDecimal } from "@/lib/parseDecimal";
import { State } from "../State";

function LiveField() {
  const [value, setValue] = useState("1.500");
  const [touched, setTouched] = useState(false);
  const number = parseDecimal(value, 2);
  const valid = number !== undefined && number !== "0";

  return (
    <DecimalField
      label="Precio por saco"
      sign="$"
      unit="en dólares"
      value={value}
      hint={`Se guarda como ${number ?? "nada"}`}
      error={touched && !valid ? "Escribe un precio mayor que cero." : undefined}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => setTouched(true)}
    />
  );
}

export function DecimalFieldPreview() {
  return (
    <div className="grid gap-8 sm:grid-cols-3">
      <State name="en vivo">
        <LiveField />
      </State>
      <State name="cantidad">
        <DecimalField label="Kilos por saco" defaultValue="10" />
      </State>
      <State name="bolívares">
        <DecimalField label="Precio por saco" sign="Bs" unit="en bolívares" defaultValue="22.801,16" />
      </State>
      <State name="invalid">
        <DecimalField
          label="Precio por saco"
          sign="$"
          unit="en dólares"
          defaultValue="0"
          error="Escribe un precio mayor que cero."
        />
      </State>
      <State name="disabled">
        <DecimalField label="Precio por saco" sign="$" unit="en dólares" defaultValue="24,00" disabled />
      </State>
      <State name="dos juntos · si no caben, uno debajo del otro">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3">
          <DecimalField label="Kilos por saco" defaultValue="10" />
          <DecimalField label="Precio por saco" sign="Bs" unit="en bolívares" defaultValue="22.801,16" />
        </div>
      </State>
    </div>
  );
}
