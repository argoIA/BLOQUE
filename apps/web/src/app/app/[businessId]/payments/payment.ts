import type { Currency, NewPayment, Order, Payment, PaymentMethod } from "@bloque/api/types";
import { money, positive, positiveNumber, typedMoney } from "@/lib/amounts";
import { dayProblem, type Errors } from "../inventory/checkLoad";
import type { Payment as Paid } from "../inventory/load";
import type { UsedRate } from "../inventory/rates";

export type PaymentsData = { payments: Payment[]; at: number };
export type PaymentDraft = Paid & { isWhole: boolean; amount: string; method: PaymentMethod | null };
export type MethodFilter = PaymentMethod | "all";

export const methods: { value: PaymentMethod; label: string }[] = [
  { value: "cash", label: "Efectivo" },
  { value: "transfer", label: "Transferencia" },
  { value: "mobile_payment", label: "Pago móvil" },
  { value: "zelle", label: "Zelle" },
];
const spoken: Record<PaymentMethod, string> = {
  cash: "en efectivo",
  transfer: "por transferencia",
  mobile_payment: "por pago móvil",
  zelle: "por Zelle",
};

export const methodName = (method: PaymentMethod) => methods.find(({ value }) => value === method)!.label;
export const byMethod = (method: PaymentMethod) => spoken[method];

export const emptyPayment = (today: string): PaymentDraft => ({
  isWhole: true,
  amount: "",
  currency: "USD",
  rateKind: "bcv_usd",
  customRate: "",
  method: null,
  day: today,
});

export const isPaymentStarted = ({ isWhole, amount, currency, method }: PaymentDraft) =>
  !isWhole || amount !== "" || currency !== "USD" || method !== null;

export function parsePayment(saved: string | null): PaymentDraft | null {
  try {
    const draft = saved && (JSON.parse(saved) as PaymentDraft);
    if (!draft) return null;
    const isWholeDraft =
      [draft.amount, draft.customRate, draft.day].every((text) => typeof text === "string") &&
      ["USD", "VES"].includes(draft.currency) &&
      ["bcv_usd", "bcv_eur", "custom"].includes(draft.rateKind) &&
      (draft.method === null || methods.some(({ value }) => value === draft.method));
    return isWholeDraft ? draft : null;
  } catch {
    return null;
  }
}

const cents = (value: number) => Math.round(value * 100) / 100;

export function paymentTotals({ isWhole, amount, currency }: PaymentDraft, owed: string, rate: UsedRate | null) {
  const left = Number(owed);
  const per = currency === "USD" ? 1 : (rate?.value ?? NaN);
  const value = isWhole ? left : cents((positiveNumber(amount) || 0) / per);
  return { value, after: cents(left - value), inBolivars: isWhole ? cents(left * per) : positiveNumber(amount) || 0 };
}

export function checkPaid(draft: PaymentDraft, owed: string, rate: UsedRate | null, today: string): Errors {
  const { after, value } = paymentTotals(draft, owed, rate);
  const day = dayProblem(draft.day, today);
  const needsRate = draft.currency === "VES" && rate === null;
  const amount = !positive(draft.amount, 2)
    ? "Escribe un número mayor que cero, con dos decimales como máximo."
    : !needsRate && after < 0
      ? `Este pedido solo debe ${money(Number(owed))}.`
      : !needsRate && value < 0.01 && "Es menos de un céntimo de dólar.";

  return {
    ...(!draft.isWhole && amount && { amount }),
    ...(needsRate && { rate: "Falta la tasa." }),
    ...(!draft.method && { method: "Elige cómo te pagó." }),
    ...(day && { day }),
  };
}

export function withCurrency(draft: PaymentDraft, currency: Currency, rate: UsedRate | null): PaymentDraft {
  const typed = positiveNumber(draft.amount);
  if (currency === draft.currency || !(typed > 0)) return { ...draft, currency };
  const converted = rate ? typedMoney(currency === "VES" ? typed * rate.value : typed / rate.value) : "";
  return { ...draft, currency, amount: converted };
}

export function toPayment(
  draft: PaymentDraft,
  id: string,
  { id: orderId, owed }: Pick<Order, "id" | "owed">,
): NewPayment {
  const { isWhole, amount, currency, rateKind, customRate, method, day } = draft;
  const isVes = currency === "VES";
  return {
    id,
    orderId,
    isWhole,
    amount: isWhole ? owed : (positive(amount) ?? "0"),
    currency,
    rateKind: isVes ? rateKind : null,
    rate: isVes && rateKind === "custom" ? (positive(customRate) ?? null) : null,
    method: method ?? "cash",
    paidOn: day,
  };
}

export const owedNow = (details: unknown) => Number((details as { owed: string }).owed);
export const owedText = (details: unknown) =>
  owedNow(details) > 0 ? `Este pedido ahora debe ${money(owedNow(details))}.` : "Este pedido ya está pagado.";
