import type { Product, Supplier } from "@bloque/api/types";
import { createContext, useContext } from "react";
import type { ActionResult } from "@/lib/attempt";
import type { ClientsData } from "../clients/client";
import type { Message } from "../notice";
import type { OrdersData, SaleData } from "../orders/order";
import type { PaymentsData } from "../payments/payment";
import type { ProductsView } from "../products/productsView";
import type { Creation, OutboxItem, Receipt, Sent } from "./item";
import type { StockData } from "./projected";

export type Seen = {
  stock?: StockData;
  suppliers?: Supplier[];
  products?: Product[];
  clients?: ClientsData;
  orders?: OrdersData;
  sale?: SaleData;
  payments?: PaymentsData;
  productsAt?: number;
  view?: ProductsView;
};

type Outbox = {
  businessId: string;
  userId: string;
  items: OutboxItem[] | null;
  sent: Sent[];
  held: string | null;
  isCounting: boolean;
  news: Message[];
  hasJustKept: boolean;
  settle: () => void;
  isOffline: boolean;
  freshFrom: number;
  isDown: () => boolean;
  seen: Seen;
  remember: (seen: Seen) => void;
  save: (label: string, creation: Creation) => Promise<ActionResult<Receipt | null>>;
  discard: (id: string) => Promise<void>;
};

export const OutboxContext = createContext<Outbox | null>(null);

export function useOutbox() {
  const outbox = useContext(OutboxContext);
  if (!outbox) throw new Error("useOutbox needs an OutboxProvider");
  return outbox;
}
