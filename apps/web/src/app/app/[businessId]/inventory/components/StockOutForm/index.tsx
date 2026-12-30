"use client";

import type { Material, StockOutReason } from "@bloque/api/types";
import { useState } from "react";
import { Button } from "@/components/Button";
import { DecimalField } from "@/components/DecimalField";
import { OptionGroup, type Option } from "@/components/OptionGroup";
import { SelectField } from "@/components/SelectField";
import { Summary } from "@/components/Summary";
import { TextField } from "@/components/TextField";
import { money, quantity } from "@/lib/amounts";
import { FormWithPanel } from "../../../components/FormWithPanel";
import { InnerView } from "../../../components/InnerView";
import { reasonNames } from "../../movementText";
import { capital, measureWord, packagings } from "../../packaging";
import { checkStockOut, type CountIn, emptyStockOut, type StockOutDraft, stockOutTotals } from "../../stockOut";
import { useErrors } from "../../useErrors";
import { useSendStockOut } from "../../useSendStockOut";

type StockOutFormProps = {
  businessId: string;
  home: string;
  back: string;
  materials: Material[];
  chosen: string;
  today: string;
};

const reasons: Option<StockOutReason>[] = (["damaged", "returned", "other"] as const).map((value) => ({
  value,
  label: reasonNames[value],
}));

function wordsFor(material: Material | undefined, countIn: CountIn) {
  if (!material) return { choices: null, question: "¿Cuánto sale?" };
  const { packaging, content, measure } = material;
  const { many, howMany } = packagings[packaging];
  const choices: Option<CountIn>[] = [
    { value: "packages", label: `${capital(many)} de ${quantity(Number(content), measure)}` },
    { value: "measure", label: measureWord(measure) },
  ];

  return {
    choices: packaging === "loose" ? null : choices,
    question:
      countIn === "packages"
        ? `${howMany} salen?`
        : `${measure === "unit" ? "¿Cuántas unidades" : "¿Cuántos kilos"} salen?`,
  };
}

export function StockOutForm({ businessId, home, back, materials, chosen, today }: StockOutFormProps) {
  const [draft, setDraft] = useState(() => emptyStockOut(chosen));
  const { errors, problem, show, clear } = useErrors();
  const { isSaving, send } = useSendStockOut({ businessId, home, today, onProblem: show });
  const material = materials.find(({ id }) => id === draft.materialId);
  const { choices, question } = wordsFor(material, draft.countIn);
  const { leaving, left, cost } = stockOutTotals(draft, material);
  const isPossible = material !== undefined && leaving > 0 && left >= 0;

  function change(next: Partial<StockOutDraft>, ...cleared: string[]) {
    clear(...cleared);
    setDraft((current) => ({ ...current, ...next }));
  }

  function save() {
    const found = checkStockOut(draft, material);
    if (!material || Object.keys(found).length > 0) return show(found);
    send(draft, material);
  }

  const summary = (
    <Summary
      rows={[
        { name: "Tienes", value: material ? quantity(Number(material.stock), material.measure) : "—" },
        { name: "Salen", value: material && leaving > 0 ? quantity(leaving, material.measure) : "—" },
        { name: "Te quedan", value: isPossible ? quantity(left, material.measure) : "—" },
        {
          name: draft.reason === "returned" || draft.reason === "other" ? "Costó lo que sale" : "Pierdes",
          value: isPossible && cost >= 0 ? money(cost) : "—",
        },
      ]}
    />
  );
  const button = (
    <Button type="submit" loading={isSaving}>
      {isSaving ? "Guardando…" : "Sacar"}
    </Button>
  );

  return (
    <InnerView title="Sacar del inventario" back={back}>
      <FormWithPanel summary={summary} buttons={button} problem={problem} onSubmit={save}>
        <SelectField
          label="Insumo"
          placeholder="Elige un insumo"
          options={materials.map(({ id, name }) => ({ value: id, name }))}
          value={draft.materialId}
          error={errors.material}
          onChange={(event) =>
            change({ materialId: event.target.value, countIn: "measure", amount: "" }, "material", "amount")
          }
        />
        {choices && (
          <OptionGroup
            legend="¿Cómo lo cuentas?"
            options={choices}
            value={draft.countIn}
            onChange={(countIn) => change({ countIn }, "amount")}
          />
        )}
        <DecimalField
          label={question}
          value={draft.amount}
          error={errors.amount}
          onChange={(event) => change({ amount: event.target.value }, "amount")}
        />
        <OptionGroup
          legend="¿Qué pasó?"
          options={reasons}
          value={draft.reason}
          error={errors.reason}
          onChange={(reason) => change({ reason }, "reason", "note")}
        />
        {draft.reason === "other" && (
          <TextField
            label="Nota"
            maxLength={500}
            autoComplete="off"
            value={draft.note}
            error={errors.note}
            onChange={(event) => change({ note: event.target.value }, "note")}
          />
        )}
      </FormWithPanel>
    </InnerView>
  );
}
