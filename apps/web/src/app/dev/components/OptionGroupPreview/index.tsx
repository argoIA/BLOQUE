"use client";

import { useState } from "react";
import { OptionGroup } from "@/components/OptionGroup";
import { State } from "../State";

export function OptionGroupPreview() {
  const [currency, setCurrency] = useState<"USD" | "VES">("USD");
  const [rate, setRate] = useState<"bcv_usd" | "bcv_eur" | "custom">("bcv_usd");
  const [packaging, setPackaging] = useState<"sack" | "box" | "loose" | "pack">("sack");
  const [reason, setReason] = useState<"damaged" | "returned" | "other">();

  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <State name="even · mismo ancho">
        <OptionGroup
          legend="¿En qué moneda pagaste?"
          value={currency}
          onChange={setCurrency}
          options={[
            { value: "USD", label: "Dólares", icon: "dollar" },
            { value: "VES", label: "Bolívares", icon: "bolivar" },
          ]}
        />
      </State>
      <State name="even · tres con icono">
        <OptionGroup
          legend="¿A qué tasa?"
          value={rate}
          onChange={setRate}
          options={[
            { value: "bcv_usd", label: "Dólar BCV", icon: "dollar" },
            { value: "bcv_eur", label: "Euro BCV", icon: "euro" },
            { value: "custom", label: "Otra tasa", icon: "exchange" },
          ]}
        />
      </State>
      <State name="pairs · dos por fila">
        <OptionGroup
          legend="¿Cómo viene?"
          layout="pairs"
          value={packaging}
          onChange={setPackaging}
          options={[
            { value: "sack", label: "Saco" },
            { value: "box", label: "Caja" },
            { value: "loose", label: "Suelto" },
            { value: "pack", label: "Unidades" },
          ]}
        />
      </State>
      <State name="even · sin elegir, con error">
        <OptionGroup
          legend="¿Qué pasó?"
          value={reason}
          onChange={setReason}
          error={reason ? undefined : "Elige qué pasó."}
          options={[
            { value: "damaged", label: "Se dañó" },
            { value: "returned", label: "Lo devolví" },
            { value: "other", label: "Otra cosa" },
          ]}
        />
      </State>
    </div>
  );
}
