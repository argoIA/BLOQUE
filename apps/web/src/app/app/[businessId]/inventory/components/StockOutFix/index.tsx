"use client";

import type { Material, StockOutMovement } from "@bloque/api/types";
import { useState } from "react";
import { Button } from "@/components/Button";
import { DecimalField } from "@/components/DecimalField";
import { InlineMessage } from "@/components/InlineMessage";
import { Lines } from "@/components/Lines";
import { positive, typedNumber } from "@/lib/amounts";
import { dayName } from "@/lib/days";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { correctStockOut } from "../../correctionActions";
import { effectText } from "../../effectText";
import { useCorrection } from "../../useCorrection";
import { useErrors } from "../../useErrors";
import { VoidDialog } from "../VoidDialog";

type StockOutFixProps = {
  businessId: string;
  back: string;
  material: Material;
  stockOut: StockOutMovement;
  today: string;
};

export function StockOutFix({ businessId, back, material, stockOut, today }: StockOutFixProps) {
  const { id, version, quantity: before, movedOn } = stockOut;
  const { name, measure } = material;
  const [amount, setAmount] = useState(() => typedNumber(before));
  const { errors, problem, show, clear } = useErrors();
  const { pending, voiding, askVoid, leave, send } = useCorrection({
    businessId,
    noun: "salida",
    kind: "stock-out",
    id,
    leaveTo: back,
    measure,
    today,
    onProblem: show,
  });
  const voided = [{ name, measure, by: Number(before) }];

  function correct(quantity: string | null) {
    send(() => correctStockOut(businessId, id, { version, quantity }, material.id), {
      isVoid: quantity === null,
      movesDay: false,
      changes: quantity === null ? voided : [{ name, measure, by: Number(before) - Number(quantity) }],
    });
  }

  function save() {
    const quantity = positive(amount);
    if (!quantity) return show({ amount: "Escribe un número mayor que cero." });
    if (Number(quantity) === Number(before)) return leave();
    correct(quantity);
  }

  const buttons = (
    <>
      <Button type="submit" loading={pending && !voiding} disabled={Boolean(voiding)}>
        {pending && !voiding ? "Guardando…" : "Guardar corrección"}
      </Button>
      <Button variant="secondary" size="lg" disabled={pending} onClick={askVoid}>
        Anular salida
      </Button>
    </>
  );

  return (
    <InnerView
      title="Corregir salida"
      subtitle={<Lines text={`${name}\n${dayName(movedOn, today)}`} />}
      back={back}
      isDirty={amount !== typedNumber(before)}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        className="flex grow flex-col lg:max-w-100"
      >
        <div className="flex flex-col gap-7 pb-10 lg:pb-0">
          <DecimalField
            label={measure === "unit" ? "¿Cuántas unidades salieron?" : "¿Cuántos kilos salieron?"}
            value={amount}
            error={errors.amount}
            onChange={(event) => {
              clear("amount");
              setAmount(event.target.value);
            }}
          />
          <p className="text-base/6 text-content-muted">Queda anotado quién lo cambió y qué decía antes.</p>
          {problem && <InlineMessage tone="error">{problem}</InlineMessage>}
          <div className="hidden flex-col gap-4 lg:flex">{buttons}</div>
        </div>
        <BottomBar>{buttons}</BottomBar>
      </form>
      {voiding && (
        <VoidDialog {...voiding} noun="salida" effect={effectText(voided)} onConfirm={() => correct(null)} />
      )}
    </InnerView>
  );
}
