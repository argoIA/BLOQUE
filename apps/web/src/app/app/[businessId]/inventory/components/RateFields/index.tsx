import type { RateKind } from "@bloque/api/types";
import { DecimalField } from "@/components/DecimalField";
import { Icon } from "@/components/Icon";
import { OptionGroup, type Option } from "@/components/OptionGroup";
import { money } from "@/lib/amounts";
import { shortDay } from "@/lib/days";
import type { Payment } from "../../load";
import { isRateMissing, rateNames, rateUnits, type RatesByDay, type UsedRate } from "../../rates";

type RateFieldsProps = {
  payment: Payment;
  known: RatesByDay;
  rate: UsedRate | null;
  today: string;
  error: string | undefined;
  customLabel?: string;
  onChange: (change: Partial<Payment>) => void;
};

const options: Option<RateKind>[] = [
  { value: "bcv_usd", label: rateNames.bcv_usd, icon: "dollar" },
  { value: "bcv_eur", label: rateNames.bcv_eur, icon: "euro" },
  { value: "custom", label: rateNames.custom, icon: "exchange" },
];

export function RateFields({ payment, known, rate, today, error, customLabel = "Tasa que te cobraron (Bs por dólar)", onChange }: RateFieldsProps) {
  const { rateKind, customRate } = payment;
  const isMissing = isRateMissing(payment, known, rate);
  const missing = "No tenemos la tasa del BCV de ese día. Elige «Otra tasa» y escríbela.";

  return (
    <div data-invalid={isMissing && error ? true : undefined}>
      <OptionGroup
        legend="¿A qué tasa?"
        options={options}
        value={rateKind}
        onChange={(value) => onChange({ rateKind: value })}
        error={rateKind !== "custom" && isMissing ? missing : undefined}
      />
      {rateKind === "custom" ? (
        <div className="mt-7">
          <DecimalField
            label={customLabel}
            sign="Bs"
            value={customRate}
            error={error}
            onChange={(event) => onChange({ customRate: event.target.value })}
          />
        </div>
      ) : (
        <div aria-live="polite" className="mt-3 text-base/6">
          {!rate && !isMissing && <span className="text-content-muted">Buscando la tasa…</span>}
          {rate && (
            <>
              <strong className="block font-semibold tabular-nums">
                {money(rate.value, "VES")} por {rateUnits[rateKind]}
              </strong>
              <RateNote rate={rate} today={today} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

function RateNote({ rate: { rateOn, isStale }, today }: { rate: UsedRate; today: string }) {
  if (!rateOn) return null;
  const day = shortDay(rateOn, today);

  if (isStale) {
    return (
      <span className="flex gap-1 text-sm/5 font-medium text-warning">
        <Icon name="alert-warning" size={16} className="mt-0.5 shrink-0" />
        Sin conexión. Es la última que tenemos, del {day}.
      </span>
    );
  }
  return (
    <span className="block text-sm/5 text-content-muted">
      {rateOn === today ? `Tasa del BCV de hoy, ${day}. Se actualiza sola.` : `Tasa del BCV del ${day}.`}
    </span>
  );
}
