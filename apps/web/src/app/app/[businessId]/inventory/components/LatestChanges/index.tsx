import type { PriceRecord } from "@bloque/api/types";
import { PriceChange } from "@/components/PriceChange";
import { latestChanges } from "../../supplierPrices";

export function LatestChanges({ prices }: { prices: PriceRecord[] }) {
  return (
    <span className="flex flex-col gap-3">
      {latestChanges(prices).map(({ tone, text }) => (
        <PriceChange key={tone} tone={tone}>
          {text}
        </PriceChange>
      ))}
    </span>
  );
}
