import type { SellerMaterial } from "@bloque/api/types";
import { cellDetail } from "@/components/Table/cell";
import { quantity } from "@/lib/amounts";
import type { Stocked } from "../../../outbox/projected";
import { unsentLines } from "../../unsentText";

type StockLeftProps = { material: SellerMaterial & Partial<Pick<Stocked, "coming" | "leaving">> };

export function StockLeft({ material }: StockLeftProps) {
  const { stock, stockAfterPurchase, measure, coming = 0, leaving = 0 } = material;
  const isLess = Number(stock) < Number(stockAfterPurchase ?? 0);

  return (
    <>
      <span className="block">{quantity(Number(stock), measure)}</span>
      {isLess && (
        <span className={`${cellDetail} text-content-muted`}>de {quantity(Number(stockAfterPurchase), measure)}</span>
      )}
      {unsentLines({ coming, leaving, measure }).map((line) => (
        <span key={line} className={`${cellDetail} font-medium text-to-send`}>
          {line}
        </span>
      ))}
    </>
  );
}
