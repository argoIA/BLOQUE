import type { Currency } from "@bloque/api/types";
import { InlineMessage } from "@/components/InlineMessage";
import { OptionGroup, type Option } from "@/components/OptionGroup";
import type { Errors } from "../../checkLoad";
import type { Payment } from "../../load";
import type { RatesByDay, UsedRate } from "../../rates";
import { DayField } from "../DayField";
import { RateFields } from "../RateFields";

export type PaymentFieldsProps = {
  payment: Payment;
  known: RatesByDay;
  rate: UsedRate | null;
  hasConverted: boolean;
  dayLabel: string;
  today: string;
  errors: Errors;
  onPay: (change: Partial<Payment>) => void;
};

const currencies: Option<Currency>[] = [
  { value: "USD", label: "Dólares", icon: "dollar" },
  { value: "VES", label: "Bolívares", icon: "bolivar" },
];

export function PaymentFields(props: PaymentFieldsProps) {
  const { payment, known, rate, hasConverted, dayLabel, today, errors, onPay } = props;

  return (
    <>
      <DayField
        label={dayLabel}
        day={payment.day}
        today={today}
        error={errors.day}
        onChange={(day) => onPay({ day })}
      />
      <OptionGroup
        legend="¿En qué moneda pagaste?"
        options={currencies}
        value={payment.currency}
        onChange={(currency) => onPay({ currency })}
      />
      {payment.currency === "VES" && (
        <RateFields payment={payment} known={known} rate={rate} today={today} error={errors.rate} onChange={onPay} />
      )}
      <div aria-live="polite" className="empty:hidden">
        {hasConverted && (
          <InlineMessage tone="info">
            Convertimos los precios. Revísalos con tu factura.
          </InlineMessage>
        )}
      </div>
    </>
  );
}
