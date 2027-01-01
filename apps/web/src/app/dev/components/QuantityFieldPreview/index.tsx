"use client";

import { useState } from "react";
import { QuantityField } from "@/components/QuantityField";
import { State } from "../State";

export function QuantityFieldPreview() {
  const [amount, setAmount] = useState("50");
  const [wrong, setWrong] = useState("90");

  return (
    <>
      <State name="default">
        <QuantityField label="Cantidad de Malla de ajo 100 g" value={amount} onChange={setAmount} />
      </State>
      <State name="error">
        <QuantityField
          label="Cantidad de Malla de ajo 250 g"
          value={wrong}
          max={40}
          error="Solo alcanza para 40."
          onChange={setWrong}
        />
      </State>
    </>
  );
}
