import { cellDetail } from "@/components/Table/cell";
import { money, perMeasure } from "@/lib/amounts";
import type { Stocked } from "../../../outbox/projected";
import { costNote } from "../../unsentText";

type StockCostProps = { material: Stocked; prefix?: string };

export function StockCost({ material, prefix = "" }: StockCostProps) {
  const { averageCost, measure, stockValue } = material;
  const [price, unit] = averageCost === null ? [] : perMeasure(Number(averageCost), measure).split("/");
  const note = costNote(material);

  return (
    <>
      <span className="block">
        {prefix}
        {price ? money(Number(stockValue)) : "—"}
      </span>
      {price && (
        <span className={`${cellDetail} text-content-muted`}>
          {price}/<wbr />
          {unit}
        </span>
      )}
      {note && <span className={`${cellDetail} text-content-muted`}>{note}</span>}
    </>
  );
}
