import type { SellerMaterial } from "@bloque/api/types";
import { quantity } from "@/lib/amounts";

export function StockLeft({ material: { stock, stockAfterPurchase, measure } }: { material: SellerMaterial }) {
  const isLess = Number(stock) < Number(stockAfterPurchase ?? 0);

  return (
    <>
      <span className="block">{quantity(Number(stock), measure)}</span>
      {isLess && (
        <span className="block text-sm/5 text-content-muted">de {quantity(Number(stockAfterPurchase), measure)}</span>
      )}
    </>
  );
}
