import type { Delivery, Order, OrderLine, PaymentMethod } from "@bloque/api/types";
import type { Errors } from "../inventory/checkLoad";
import { keyOf, sumRows, totalOf } from "./orderDraft";

export type DeliveryDraft = { isWhole: boolean; received: Record<string, string>; method: PaymentMethod | null };

export const startDelivery = (lines: OrderLine[]): DeliveryDraft => ({
  isWhole: true,
  received: Object.fromEntries(lines.map(({ productId, quantity }) => [productId, String(quantity)])),
  method: null,
});

const receivedOf = ({ isWhole, received }: DeliveryDraft, { productId, quantity }: OrderLine) =>
  isWhole ? String(quantity) : (received[productId] ?? "");

export const deliveryTotal = (draft: DeliveryDraft, lines: OrderLine[]) =>
  sumRows(lines.map((line) => ({ total: totalOf(receivedOf(draft, line), line.price) })));

export function checkDelivery(draft: DeliveryDraft, lines: OrderLine[], paysNow: boolean) {
  const errors: Errors = {};
  for (const line of lines) {
    const amount = receivedOf(draft, line);
    if (amount === "") errors[keyOf(line.productId)] = "Escribe cuántos recibió. Si no recibió, pon 0.";
    else if (Number(amount) > line.quantity)
      errors[keyOf(line.productId)] = `Pidió ${line.quantity}. No puede recibir más.`;
  }
  if (paysNow && !draft.method) errors.method = "Elige cómo te pagó.";

  const isNothing = Object.keys(errors).length === 0 && lines.every((line) => Number(receivedOf(draft, line)) === 0);
  return { errors, problem: isNothing ? "No recibió nada. Elige «Todavía no» o cancela el pedido." : null };
}

export const toDelivery = (
  draft: DeliveryDraft,
  lines: OrderLine[],
  { version }: Order,
  paysNow: boolean,
): Delivery => ({
  version,
  lines: lines.map((line) => ({ productId: line.productId, quantity: Number(receivedOf(draft, line)) })),
  method: paysNow ? draft.method : null,
});
