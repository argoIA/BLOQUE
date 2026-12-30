import type { Material, NewStockOut, StockOutReason } from "@bloque/api/types";
import { money, positive, positiveNumber, quantity } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import type { Message } from "../notice";
import type { Errors } from "./checkLoad";
import { effectText } from "./effectText";

export type CountIn = "packages" | "measure";
export type StockOutDraft = {
  id: string;
  materialId: string;
  countIn: CountIn;
  amount: string;
  reason: StockOutReason | undefined;
  note: string;
};

export const emptyStockOut = (materialId: string): StockOutDraft => ({
  id: crypto.randomUUID(),
  materialId,
  countIn: "measure",
  amount: "",
  reason: undefined,
  note: "",
});

export const contentPer = ({ countIn }: StockOutDraft, material: Material | undefined) =>
  countIn === "packages" && material ? Number(material.content) : 1;

const exact = (value: number) => value.toFixed(6).replace(/\.?0+$/, "");

export function stockOutTotals(draft: StockOutDraft, material: Material | undefined) {
  const leaving = Number(exact((positiveNumber(draft.amount) || 0) * contentPer(draft, material)));
  const left = Number(exact(Number(material?.stock ?? 0) - leaving));
  return { leaving, left, cost: leaving * Number(material?.averageCost ?? NaN) };
}

export function checkStockOut(draft: StockOutDraft, material: Material | undefined): Errors {
  const { left } = stockOutTotals(draft, material);
  const amount = !positive(draft.amount)
    ? "Escribe un número mayor que cero."
    : material && left < 0 && `Solo tienes ${quantity(Number(material.stock), material.measure)}.`;

  return {
    ...(!material && { material: "Elige un insumo." }),
    ...(amount && { amount }),
    ...(!draft.reason && { reason: "Elige qué pasó." }),
    ...(draft.reason === "other" && !draft.note.trim() && { note: "Escribe qué pasó." }),
  };
}

export function toStockOut(draft: StockOutDraft, material: Material, today: string): NewStockOut {
  const { id, reason = "damaged", note } = draft;
  return {
    id,
    materialId: material.id,
    quantity: exact(stockOutTotals(draft, material).leaving),
    reason,
    note: reason === "other" ? note.trim() : null,
    takenOn: today,
  };
}

export function takenMessage(draft: StockOutDraft, material: Material, version: number): Message {
  const { leaving, cost } = stockOutTotals(draft, material);
  const { name, measure } = material;
  const lost = draft.reason === "damaged" ? "Perdiste" : cost === 1 ? "Costó" : "Costaron";

  return {
    tone: "success",
    title: "Inventario actualizado.",
    text: `Sacaste ${quantity(leaving, measure)} de ${lowerFirst(name)}.${cost > 0 ? ` ${lost} ${money(cost)}.` : ""}`,
    undo: {
      target: { kind: "stock-out", id: draft.id, version },
      noun: "salida",
      effect: effectText([{ name, measure, by: leaving }]),
      isNew: true,
    },
  };
}
