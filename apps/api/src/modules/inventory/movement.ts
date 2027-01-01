import type { Packaging } from "./material.ts";
import type { Currency, RateKind } from "./purchase.ts";
import type { StockOutReason } from "./stockOut.ts";

type Person = { firstName: string; lastName: string };
type LineBefore = { materialId: string; packaging: Packaging; content: string; packages: string; price: string };

export type LastChange = Person & {
  action: "corrected" | "cancelled";
  changedAt: string;
  before: {
    quantity?: string;
    supplierName?: string | null;
    purchasedOn?: string;
    currency?: Currency;
    rate?: string | null;
    lines?: LineBefore[];
  } | null;
};

type MovementBase = Person & {
  id: string;
  movedOn: string;
  status: "active" | "cancelled";
  version: number;
  quantity: string;
  unitCost: string | null;
  movementValue: string | null;
  createdAt: string;
  lastChange: LastChange | null;
};

export type PurchaseMovement = MovementBase & {
  kind: "purchase";
  packaging: Packaging;
  content: string;
  packages: string;
  price: string;
  currency: Currency;
  rateKind: RateKind | null;
  rate: string | null;
  supplierId: string | null;
  supplierName: string | null;
};

export type StockOutMovement = MovementBase & {
  kind: "stock_out";
  reason: StockOutReason;
  note: string | null;
};
export type OrderMovement = MovementBase & {
  kind: "order";
  note: string;
  clientName: string;
};
export type Movement = PurchaseMovement | StockOutMovement | OrderMovement;
