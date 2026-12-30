"use client";

import { useState } from "react";
import { SelectField } from "@/components/SelectField";
import { State } from "../State";

const options = [
  { value: "garlic", name: "Ajo criollo" },
  { value: "onion", name: "Cebolla blanca" },
];

export function SelectFieldPreview() {
  const [value, setValue] = useState("");
  const field = { label: "Insumo", placeholder: "Elige un insumo", options };

  return (
    <div className="flex max-w-100 flex-col gap-8">
      <State name="default">
        <SelectField {...field} value={value} onChange={(event) => setValue(event.target.value)} />
      </State>
      <State name="error">
        <SelectField {...field} value="" error="Elige un insumo." onChange={() => {}} />
      </State>
    </div>
  );
}
