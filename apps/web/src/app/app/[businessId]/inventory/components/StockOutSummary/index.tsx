import { Summary } from "@/components/Summary";
import { money, quantity } from "@/lib/amounts";
import { LastSeen } from "../../../components/LastSeen";
import type { Stocked } from "../../../outbox/projected";
import { type StockOutDraft, stockOutTotals } from "../../stockOut";

type StockOutSummaryProps = { draft: StockOutDraft; material: Stocked | undefined; at: number };

export function StockOutSummary({ draft, material, at }: StockOutSummaryProps) {
  const { leaving, left, cost } = stockOutTotals(draft, material);
  const isPossible = material !== undefined && leaving > 0 && left >= 0;

  return (
    <>
      <Summary
        rows={[
          { name: "Tienes", value: material ? quantity(Number(material.stock), material.measure) : "—" },
          { name: "Salen", value: material && leaving > 0 ? quantity(leaving, material.measure) : "—" },
          { name: "Te quedan", value: isPossible ? quantity(left, material.measure) : "—" },
          {
            name: draft.reason === "returned" || draft.reason === "other" ? "Costó lo que sale" : "Pierdes",
            value: isPossible && cost >= 0 ? money(cost) : "—",
          },
        ]}
      />
      {material?.isCostLate && (
        <p className="mt-5 text-sm/5 text-content-muted">El costo no cuenta las cargas por enviar.</p>
      )}
      <LastSeen at={at} isAnnounced={false} />
    </>
  );
}
