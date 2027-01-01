"use client";

import type { Currency, Order } from "@bloque/api/types";
import { useState } from "react";
import { Button } from "@/components/Button";
import { DecimalField } from "@/components/DecimalField";
import { InlineMessage } from "@/components/InlineMessage";
import { type Option, OptionGroup } from "@/components/OptionGroup";
import { Summary } from "@/components/Summary";
import { money, signs } from "@/lib/amounts";
import { FormWithPanel } from "../../../components/FormWithPanel";
import { InnerView } from "../../../components/InnerView";
import { LastSeen } from "../../../components/LastSeen";
import { DayField } from "../../../inventory/components/DayField";
import { RateFields } from "../../../inventory/components/RateFields";
import { rateFor } from "../../../inventory/rates";
import { useErrors } from "../../../inventory/useErrors";
import { OrderName } from "../../../orders/components/OrderName";
import { useReview } from "../../../orders/useReview";
import { useKeptDraft } from "../../../useKeptDraft";
import {
  checkPaid,
  emptyPayment,
  isPaymentStarted,
  methods,
  parsePayment,
  type PaymentDraft,
  paymentTotals,
  withCurrency,
} from "../../payment";
import { useKnownRates } from "../../useKnownRates";
import { usePaymentSave } from "../../usePaymentSave";
import { useWaiting } from "../../useWaiting";
import { PaymentReview } from "../PaymentReview";

type PaymentFormProps = {
  businessId: string;
  order: Order;
  at: number;
  back: string;
  waitAt: string;
  today: string;
  fix?: { id: string; draft: PaymentDraft };
  draftKey?: string;
};

const notSaved = "No pudimos guardarlo. Lo que escribiste sigue aquí. Inténtalo otra vez.";
const currencies: Option<Currency>[] = [
  { value: "USD", label: "Dólares", icon: "dollar" },
  { value: "VES", label: "Bolívares", icon: "bolivar" },
];

export function PaymentForm({ businessId, order, at, back, waitAt, today, fix, draftKey }: PaymentFormProps) {
  const isWaiting = useWaiting();
  const { draft, setDraft, finish } = useKeptDraft<PaymentDraft>({
    draftKey,
    start: () => fix?.draft ?? emptyPayment(today),
    parse: parsePayment,
    isStarted: isPaymentStarted,
  });
  const [newOwed, setNewOwed] = useState<string | null>(null);
  const owed = newOwed ?? order.owed;
  const known = useKnownRates(draft.day);
  const rate = rateFor(draft, known);
  const { errors, problem, show, clear, clearAll } = useErrors();
  const isReady = Object.keys(checkPaid(draft, owed, rate, today)).length === 0 && Object.keys(errors).length === 0;
  const steps = useReview(true, isReady);
  const saving = usePaymentSave({
    businessId,
    order,
    back,
    waitAt,
    fixing: fix?.id,
    onSaved: finish,
    onOwed: setNewOwed,
    onProblem(found, reason) {
      if (Object.keys(found).length > 0) steps.edit();
      show(found, reason);
    },
  });
  const { value, after, inBolivars } = paymentTotals(draft, owed, rate);
  const shown = (amount: number) => (Number.isNaN(amount) ? "—" : money(amount));

  function change(next: Partial<PaymentDraft>, ...cleared: string[]) {
    clear(...cleared);
    setDraft((current) => ({ ...current, ...next }));
  }

  function review() {
    const found = checkPaid(draft, owed, rate, today);
    if (Object.keys(found).length > 0) return show(found);
    clearAll();
    steps.review();
  }

  if (steps.isReview) {
    return (
      <PaymentReview
        {...{ order, owed, draft, rate, today }}
        problem={problem ?? (saving.hasFailed ? notSaved : null)}
        isSaving={saving.isSaving}
        onConfirm={() => saving.save(draft, owed, value)}
        onBack={steps.edit}
      />
    );
  }

  return (
    <InnerView
      title="Registrar pago"
      subtitle={<OrderName order={order} />}
      back={back}
      notices={
        <>
          <LastSeen at={at} />
          {isWaiting(order.id) && (
            <div className="mt-4">
              <InlineMessage tone="to-send" title="Ya hay un pago de este pedido por enviar.">
                Lo que falta todavía no lo descuenta.
              </InlineMessage>
            </div>
          )}
        </>
      }
    >
      <FormWithPanel
        onSubmit={review}
        problem={problem}
        buttons={<Button type="submit">Revisar pago</Button>}
        summary={
          <Summary
            rows={[
              { name: "Total del pedido", value: money(Number(order.total)) },
              { name: "Ya pagó", value: money(Number(order.total) - Number(owed)) },
              { name: "Este pago", value: shown(value) },
              ...(draft.currency === "VES" && draft.isWhole && rate
                ? [{ name: "En bolívares", value: money(inBolivars, "VES") }]
                : []),
              { name: "Falta", value: shown(Math.max(after, 0)) },
            ]}
          />
        }
      >
        <OptionGroup
          legend="¿Cuánto te pagó?"
          options={[
            { value: "whole" as const, label: `Todo: ${money(Number(owed))}` },
            { value: "part" as const, label: "Una parte" },
          ]}
          value={draft.isWhole ? "whole" : "part"}
          onChange={(answer) => change({ isWhole: answer === "whole" }, "amount")}
        />
        {!draft.isWhole && (
          <DecimalField
            label="¿Qué parte?"
            sign={signs[draft.currency]}
            value={draft.amount}
            error={errors.amount}
            onChange={(event) => change({ amount: event.target.value }, "amount")}
          />
        )}
        <OptionGroup
          legend="¿En qué moneda te pagó?"
          options={currencies}
          value={draft.currency}
          onChange={(currency) => change(withCurrency(draft, currency, rate), "amount", "rate")}
        />
        {draft.currency === "VES" && (
          <RateFields
            payment={draft}
            known={known}
            rate={rate}
            today={today}
            error={errors.rate}
            customLabel="Tasa (Bs por dólar)"
            onChange={(next) => change(next, "rate", "amount")}
          />
        )}
        <OptionGroup
          legend="¿Cómo te pagó?"
          layout="pairs"
          options={methods}
          value={draft.method ?? undefined}
          error={errors.method}
          onChange={(method) => change({ method }, "method")}
        />
        <DayField
          label="Fecha del pago"
          day={draft.day}
          today={today}
          error={errors.day}
          onChange={(day) => change({ day }, "day", "rate")}
        />
      </FormWithPanel>
    </InnerView>
  );
}
