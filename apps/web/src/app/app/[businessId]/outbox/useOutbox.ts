import type { Material, Product, Supplier } from "@bloque/api/types";
import { createContext, useContext } from "react";
import type { ActionResult } from "@/lib/attempt";
import type { Message } from "../notice";
import type { ProductsView } from "../products/productsView";
import type { Creation, OutboxItem, Receipt } from "./item";

export type Seen = { materials?: Material[]; suppliers?: Supplier[]; products?: Product[]; view?: ProductsView };

type Outbox = {
  businessId: string;
  userId: string;
  items: OutboxItem[] | null;
  news: Message[];
  hasJustKept: boolean;
  settle: () => void;
  isOffline: boolean;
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
