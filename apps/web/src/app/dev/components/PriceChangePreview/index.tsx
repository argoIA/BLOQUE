import { PriceChange } from "@/components/PriceChange";
import { State } from "../State";

export function PriceChangePreview() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <State name="up">
        <PriceChange tone="up">Subió 10 %. Antes: $4,20/kg</PriceChange>
      </State>
      <State name="down">
        <PriceChange tone="down">Bajó 5 %. Antes: $4,20/kg</PriceChange>
      </State>
      <State name="same">
        <PriceChange tone="same">Mismo precio</PriceChange>
      </State>
    </div>
  );
}
