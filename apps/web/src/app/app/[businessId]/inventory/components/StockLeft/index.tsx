import type { SellerMaterial } from "@bloque/api/types";
import { cellDetail } from "@/components/Table/cell";
import { quantity } from "@/lib/amounts";
import type { Stocked } from "../../../outbox/projected";
import { LowStock } from "../../../components/LowStock";
import { lowText } from "../../lowText";
import { unsentLines } from "../../unsentText";

type StockLeftProps = {
  material: SellerMaterial & Partial<Pick<Stocked, "coming" | "leaving">>;
  prefix?: string;
  showsLoaded?: boolean;
};

export function StockLeft({ material, prefix, showsLoaded = false }: StockLeftProps) {
  const { stock, stockAfterPurchase, measure, coming = 0, leaving = 0 } = material;
  const isLess = showsLoaded && Number(stock) < Number(stockAfterPurchase ?? 0);

  return (
    <>
      <span className="block font-semibold">
        {prefix}
        {quantity(Number(stock), measure)}
      </span>
      {isLess && (
        <span className={`${cellDetail} text-content-muted`}>de {quantity(Number(stockAfterPurchase), measure)}</span>
      )}
      {!showsLoaded && material.isLow && <LowStock>{lowText(stock)}</LowStock>}
      {unsentLines({ coming, leaving, measure }).map((line) => (
        <span key={line} className={`${cellDetail} font-medium text-to-send`}>
          {line}
        </span>
      ))}
    </>
  );
}
