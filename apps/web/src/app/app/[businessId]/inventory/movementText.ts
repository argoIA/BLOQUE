import type {
  Currency,
  Measure,
  Movement,
  OrderMovement,
  Packaging,
  PriceRecord,
  StockOutReason,
} from "@bloque/api/types";
import type { IconName } from "@/components/Icon/paths";
import { count, money, quantity } from "@/lib/amounts";
import { dayName, onDay, venezuelaDay } from "@/lib/days";
import { shortName } from "@/lib/shortName";
import { lowerFirst } from "@/lib/text";
import { capital, measureOf, packagings } from "./packaging";

export const reasonNames: Record<StockOutReason, string> = {
  damaged: "Se dañó",
  returned: "Lo devolví",
  other: "Otra cosa",
};

export type StockMovement = Exclude<Movement, OrderMovement>;
type Bought = {
  packaging: Packaging;
  content: string;
  packages: string;
  price: string;
};

export const purchaseNoun = (supplierName: string | null) => (supplierName ? "compra" : "carga");

const boughtOf = (line: Bought, currency: Currency, content = "") =>
  `${packagesOf(line)}${content} a ${money(Number(line.price), currency)}`;

const rateOf = (currency: Currency, rate: string | null | undefined) =>
  currency === "VES" && rate ? `Tasa: ${money(Number(rate), "VES")} por dólar` : null;

const present = (lines: (string | null | false | undefined)[]) => lines.filter((line): line is string => Boolean(line));

export function packagesOf({ packaging, packages }: Pick<Bought, "packaging" | "packages">) {
  const { one, many } = packagings[packaging];
  return `${count(Number(packages))} ${Number(packages) === 1 ? one : many}`;
}

export const titleOf = (movement: StockMovement) => {
  if (movement.kind === "stock_out") return reasonNames[movement.reason];
  return movement.supplierName ? `Compra a ${movement.supplierName}` : "Carga sin proveedor";
};

type Look = { icon: IconName; color: string; name: string; detail: string };

const reasonLooks: Record<StockOutReason, Pick<Look, "icon" | "color">> = {
  damaged: { icon: "alert-warning", color: "text-warning" },
  returned: { icon: "arrow-left", color: "text-content" },
  other: { icon: "minus", color: "text-content" },
};

export function lookOf(movement: Movement): Look {
  if (movement.kind === "order") {
    return {
      icon: "status-success",
      color: "text-success",
      name: "Pedido entregado",
      detail: movement.clientName,
    };
  }
  const isPurchase = movement.kind === "purchase";
  const detail = isPurchase
    ? (movement.supplierName ?? "Sin proveedor")
    : `Por ${shortName(movement.firstName, movement.lastName)}`;
  const noun = isPurchase ? capital(purchaseNoun(movement.supplierName)) : "Salida";

  if (movement.status === "cancelled") {
    return { icon: "alert-error", color: "text-content-muted", name: `${noun} anulada`, detail };
  }
  if (isPurchase) return { icon: "box", color: "text-content", name: noun, detail };
  return { ...reasonLooks[movement.reason], name: reasonNames[movement.reason], detail };
}

type Priced = Pick<PriceRecord, "packaging" | "content" | "packages" | "price" | "currency" | "rate">;

export const boughtLines = (line: Priced) => present([boughtOf(line, line.currency), rateOf(line.currency, line.rate)]);

type Detail = { name: string; lines: string[] };

export function detailsOf(movement: StockMovement, today: string): Detail[] {
  const { movedOn, firstName, lastName } = movement;
  const when = { name: "Fecha", lines: [dayName(movedOn, today)] };
  const who = { name: "Registró", lines: [shortName(firstName, lastName)] };
  if (movement.kind === "stock_out") {
    return [when, who, ...(movement.note ? [{ name: "Nota", lines: [movement.note] }] : [])];
  }
  return [{ name: capital(purchaseNoun(movement.supplierName)), lines: boughtLines(movement) }, when, who];
}

export const movedQuantity = ({ kind, quantity: moved }: Movement, measure: Measure) =>
  `${kind === "purchase" ? "+" : "−"}${quantity(Number(moved), measure)}`;

function beforeLines(movement: StockMovement, materialId: string, measure: Measure, today: string) {
  const before = movement.lastChange?.before;
  if (movement.kind === "stock_out") return present([before?.quantity && quantity(Number(before.quantity), measure)]);

  const line = before?.lines?.find((item) => item.materialId === materialId);
  if (!before || !line) return [];
  const { currency = "USD", rate, supplierName, purchasedOn } = before;
  const content = line.packaging === "loose" ? "" : ` de ${quantity(Number(line.content), measureOf(line.packaging))}`;
  const sameContent = Number(line.content) === Number(movement.content);
  const sameSupplier = (supplierName ?? null) === movement.supplierName;
  const sameDay = purchasedOn === movement.movedOn;
  const sameLine =
    sameContent &&
    Number(line.packages) === Number(movement.packages) &&
    money(Number(line.price), currency) === money(Number(movement.price), movement.currency) &&
    rateOf(currency, rate) === rateOf(movement.currency, movement.rate);

  return present([
    !sameLine && boughtOf(line, currency, sameContent ? "" : content),
    !sameLine && rateOf(currency, rate)?.replace("Tasa", "tasa"),
    !sameSupplier && (supplierName ? `compra a ${supplierName}` : "sin proveedor"),
    !sameDay && purchasedOn && dayName(purchasedOn, today).toLowerCase(),
  ]);
}

export function traceLines(movement: StockMovement, materialId: string, measure: Measure, today: string) {
  const { lastChange, status } = movement;
  if (!lastChange) return [];
  const who = `por ${shortName(lastChange.firstName, lastChange.lastName)} ${onDay(venezuelaDay(new Date(lastChange.changedAt)), today)}`;
  if (status === "cancelled") return [`Anulado ${who}`, "No cuenta en el inventario"];

  const before = beforeLines(movement, materialId, measure, today);
  return before.length > 0 ? [`Corregido ${who}`, ...before.map((line) => `Antes: ${line}`)] : [];
}

export function movementLabel(action: string, movement: Movement, today: string) {
  if (movement.kind === "order") return `${action} pedido ${movement.note}`;
  const day = dayName(movement.movedOn, today).toLowerCase();
  if (movement.kind === "stock_out") return `${action} salida de ${day}: ${lowerFirst(titleOf(movement))}`;
  const from = movement.supplierName ? `: ${movement.supplierName}` : "";
  return `${action} ${purchaseNoun(movement.supplierName)} de ${day}${from}`;
}
