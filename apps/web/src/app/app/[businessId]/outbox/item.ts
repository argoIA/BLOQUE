import type { NewClient, NewOrder, NewPayment, NewProduct, NewPurchase, NewStockOut } from "@bloque/api/types";
import type { ActionResult } from "@/lib/attempt";
import type { CostChange } from "../inventory/savedMessages";
import type { Load } from "../inventory/load";
import type { StockOutDraft } from "../inventory/stockOut";
import type { ClientDraft } from "../clients/client";
import type { OrderDraft } from "../orders/orderDraft";
import type { PaymentDraft } from "../payments/payment";
import type { ProductDraft } from "../products/product";

export type Creation =
  | { kind: "purchase"; content: NewPurchase; draft: Load }
  | { kind: "stock-out"; content: NewStockOut; draft: StockOutDraft }
  | { kind: "product"; content: NewProduct; draft: ProductDraft }
  | { kind: "client"; content: NewClient; draft: ClientDraft }
  | { kind: "order"; content: NewOrder; draft: OrderDraft }
  | { kind: "payment"; content: NewPayment; draft: PaymentDraft };

export type Kind = Creation["kind"];
export type Reason = { code: string; details: unknown };
export type OutboxItem = Creation & {
  id: string;
  owner: string;
  label: string;
  savedAt: number;
  tries: number;
  refusal: Reason | null;
};

export type Rename = { sentId: string; id: string };
export type Receipt = {
  version: number;
  materials: Rename[];
  costRises: CostChange[];
  savedAt: number;
  code?: string;
  owed?: string;
  value?: string;
};
export type Sent = { item: OutboxItem; savedAt: number };
export type SendResult = ActionResult<Receipt> | { status: "unsent" };

export const ownerOf = (userId: string, businessId: string) => `${userId}:${businessId}`;

export const newItem = (owner: string, label: string, creation: Creation, savedAt: number): OutboxItem => ({
  ...creation,
  id: creation.content.id,
  owner,
  label,
  savedAt,
  tries: 0,
  refusal: null,
});

export function withRenames(item: OutboxItem, renames: Rename[]): OutboxItem {
  const changed = renames.filter(({ sentId, id }) => sentId !== id);
  const text = JSON.stringify(item);
  const next = changed.reduce((current, { sentId, id }) => current.replaceAll(sentId, id), text);
  return next === text ? item : (JSON.parse(next) as OutboxItem);
}
