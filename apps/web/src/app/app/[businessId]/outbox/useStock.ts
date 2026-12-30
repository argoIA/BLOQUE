import { useMemo } from "react";
import { projected, type StockData } from "./projected";
import { useOutbox } from "./useOutbox";

export function useStock(stock: StockData) {
  const { items, sent, held } = useOutbox();
  return useMemo(() => projected(stock, { items: items ?? [], sent, held }), [stock, items, sent, held]);
}
