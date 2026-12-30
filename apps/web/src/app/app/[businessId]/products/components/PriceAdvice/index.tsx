import { Button } from "@/components/Button";
import { money } from "@/lib/amounts";

type PriceAdviceProps = { advice: { gain: number; price: number } | null; onUse: (price: number) => void };

export function PriceAdvice({ advice, onUse }: PriceAdviceProps) {
  return (
    <div aria-live="polite">
      {advice && (
        <div className="mt-3 rounded-sm bg-surface-subtle px-4 py-5 text-[15px]/[22px] forced-colors:border">
          <p>
            Antes ganabas {money(advice.gain)} con cada uno. Para ganar lo mismo, véndelo a {money(advice.price)}.
          </p>
          <Button variant="secondary" onClick={() => onUse(advice.price)} className="mt-4">
            {`Usar ${money(advice.price)}`}
          </Button>
        </div>
      )}
    </div>
  );
}
