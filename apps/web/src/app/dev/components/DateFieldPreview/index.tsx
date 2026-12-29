"use client";

import { useState } from "react";
import { DateField } from "@/components/DateField";
import { State } from "../State";

const max = "2026-12-29";

function LiveField() {
  const [value, setValue] = useState(max);
  const [touched, setTouched] = useState(false);
  const problem = value === "" ? "Elige la fecha." : value > max ? "Elige hoy o un día anterior." : undefined;

  return (
    <DateField
      label="Fecha de la compra"
      max={max}
      value={value}
      error={touched ? problem : undefined}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => setTouched(true)}
    />
  );
}

export function DateFieldPreview() {
  return (
    <div className="grid gap-8 sm:grid-cols-3">
      <State name="en vivo · hasta el 29 dic 2026">
        <LiveField />
      </State>
      <State name="default">
        <DateField label="Fecha de la compra" max={max} />
      </State>
      <State name="invalid">
        <DateField label="Fecha de la compra" max={max} defaultValue="2026-12-31" error="Elige hoy o un día anterior." />
      </State>
      <State name="disabled">
        <DateField label="Fecha de la compra" defaultValue={max} disabled />
      </State>
    </div>
  );
}
