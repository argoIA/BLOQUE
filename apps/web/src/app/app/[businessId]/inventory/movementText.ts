import type { Currency, Measure, Movement, Packaging, PurchaseMovement, StockOutReason } from "@bloque/api/types";
import { count, money, quantity } from "@/lib/amounts";
import { dayName, venezuelaDay } from "@/lib/days";
import { lowerFirst } from "@/lib/text";
import { measureOf, packagings } from "./packaging";

export const reasonNames: Record<StockOutReason, string> = {
  damaged: "Se dañó",
  returned: "Lo devolví",
  other: "Otra cosa",
};

type Bought = { packaging: Packaging; content: string; packages: string; price: string };

export const purchaseNoun = (supplierName: string | null) => (supplierName ? "compra" : "carga");

const paid = (price: string, currency: Currency, rate: string | null | undefined) =>
  `${money(Number(price), currency)}${currency === "VES" && rate ? ` (tasa ${count(Number(rate))})` : ""}`;

function packagesOf({ packaging, packages }: Bought) {
  const { one, many } = packagings[packaging];
  return `${count(Number(packages))} ${Number(packages) === 1 ? one : many}`;
}

export const titleOf = (movement: Movement) => {
  if (movement.kind === "stock_out") return reasonNames[movement.reason];
  return movement.supplierName ? `Compra a ${movement.supplierName}` : "Carga sin proveedor";
};

export const boughtText = (movement: PurchaseMovement) =>
  `${packagesOf(movement)} a ${paid(movement.price, movement.currency, movement.rate)}`;

export function detailOf(movement: Movement, today: string) {
  const { movedOn, firstName, lastName } = movement;
  const what = movement.kind === "purchase" ? [boughtText(movement)] : [];
  return [...what, dayName(movedOn, today), `${firstName} ${lastName}`].join(" · ");
}

export const movedQuantity = ({ kind, quantity: moved }: Movement, measure: Measure) =>
  `${kind === "purchase" ? "+" : "−"}${quantity(Number(moved), measure)}`;

function changeDay(changedAt: string, today: string) {
  const name = dayName(venezuelaDay(new Date(changedAt)), today);
  return /^\d/.test(name) ? `el ${name}` : name.toLowerCase();
}

function beforeText(movement: Movement, materialId: string, measure: Measure, today: string) {
  const before = movement.lastChange?.before;
  if (movement.kind === "stock_out") return before?.quantity && quantity(Number(before.quantity), measure);

  const line = before?.lines?.find((item) => item.materialId === materialId);
  if (!before || !line) return null;
  const { currency = "USD", rate, supplierName, purchasedOn } = before;
  const content = line.packaging === "loose" ? "" : ` de ${quantity(Number(line.content), measureOf(line.packaging))}`;
  const sameContent = Number(line.content) === Number(movement.content);
  const sameSupplier = (supplierName ?? null) === movement.supplierName;
  const sameDay = purchasedOn === movement.movedOn;
  const sameLine =
    sameContent &&
    Number(line.packages) === Number(movement.packages) &&
    paid(line.price, currency, rate) === paid(movement.price, movement.currency, movement.rate);
  if (sameLine && sameSupplier && sameDay) return null;

  return [
    `${packagesOf(line)}${sameContent ? "" : content} a ${paid(line.price, currency, rate)}`,
    !sameSupplier && (supplierName ? `de ${supplierName}` : "sin proveedor"),
    !sameDay && purchasedOn && changeDay(`${purchasedOn}T12:00:00Z`, today),
  ]
    .filter(Boolean)
    .join(", ");
}

export function traceOf(movement: Movement, materialId: string, measure: Measure, today: string) {
  const { lastChange, status } = movement;
  if (!lastChange) return null;
  const who = `por ${lastChange.firstName} ${lastChange.lastName} ${changeDay(lastChange.changedAt, today)}`;
  if (status === "cancelled") return `Anulado ${who}. No cuenta en el inventario.`;

  const before = beforeText(movement, materialId, measure, today);
  return before ? `Corregido ${who}. Antes: ${before}.` : null;
}

export function fixLabel(movement: Movement, today: string) {
  const day = dayName(movement.movedOn, today).toLowerCase();
  if (movement.kind === "stock_out") return `Corregir salida de ${day}: ${lowerFirst(titleOf(movement))}`;
  const from = movement.supplierName ? `: ${movement.supplierName}` : "";
  return `Corregir ${purchaseNoun(movement.supplierName)} de ${day}${from}`;
}
