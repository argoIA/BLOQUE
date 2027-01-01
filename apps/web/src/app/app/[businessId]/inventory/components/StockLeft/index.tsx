import type { SellerMaterial } from "@bloque/api/types";
import { cellDetail } from "@/components/Table/cell";
import { quantity } from "@/lib/amounts";
import { LowStock } from "../../../components/LowStock";
import type { Stocked } from "../../../outbox/projected";
import { lowText } from "../../lowText";
import { availableText, isReserved, reservedText } from "../../stockParts";
import { unsentLines } from "../../unsentText";

type StockLeftProps = {
  material: SellerMaterial & Partial<Pick<Stocked, "coming" | "leaving">>;
};

export function Available({ material }: StockLeftProps) {
  return (
    <>
      <span className="block font-semibold">{availableText(material)}</span>
      {material.isLow && <LowStock>{lowText(material.stock)}</LowStock>}
    </>
  );
}

export function StockLeft({ material, prefix = "" }: StockLeftProps & { prefix?: string }) {
  const { stock, measure, coming = 0, leaving = 0 } = material;

  return (
    <>
      <span className="block">
        {prefix}
        {quantity(Number(stock), measure)}
      </span>
      {isReserved(material) && (
        <span className={`${cellDetail} text-content-muted`}>Apartado: {reservedText(material)}</span>
      )}
      {unsentLines({ coming, leaving, measure }).map((line) => (
        <span key={line} className={`${cellDetail} font-medium text-to-send`}>
          {line}
        </span>
      ))}
    </>
  );
}
