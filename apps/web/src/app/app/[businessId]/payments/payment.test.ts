import { expect, test } from "vitest";
import { samplePayments } from "../salesSamples";
import { checkPaid, emptyPayment, parsePayment, paymentTotals, toPayment, withCurrency } from "./payment";
import { ofMonth, receivedOf, withMethod } from "./receivable";

const today = "2027-01-01";
const rate = { value: 300, day: today } as never;
const start = { ...emptyPayment(today), method: "cash" as const };
const part = { ...start, isWhole: false, amount: "100" };

test("PAY-02: a payment covers everything that is owed or a part", () => {
  expect(paymentTotals(start, "180", null)).toMatchObject({ value: 180, after: 0 });
  expect(paymentTotals(part, "180", null)).toMatchObject({ value: 100, after: 80 });
});

test("PAY-02 and PAY-03: a payment says how much, when and how, and never more than what is owed", () => {
  expect(checkPaid(part, "180", null, today)).toEqual({});
  expect(checkPaid({ ...part, amount: "180,01" }, "180", null, today)).toEqual({
    amount: "Este pedido solo debe $180,00.",
  });
  expect(Object.keys(checkPaid({ ...part, amount: "", method: null, day: "2027-01-02" }, "180", null, today))).toEqual([
    "amount",
    "method",
    "day",
  ]);
});

test("PAY-04: in bolívares the rate says how many dollars it takes off", () => {
  const ves = { ...part, currency: "VES" as const, amount: "30.000,00" };
  expect(paymentTotals(ves, "180", rate)).toEqual({ value: 100, after: 80, inBolivars: 30000 });
  expect(paymentTotals({ ...ves, isWhole: true }, "180", rate)).toEqual({ value: 180, after: 0, inBolivars: 54000 });
  expect(checkPaid(ves, "180", null, today)).toEqual({ rate: "Falta la tasa." });
  expect(checkPaid({ ...ves, amount: "1" }, "180", rate, today)).toEqual({
    amount: "Es menos de un céntimo de dólar.",
  });
  expect(withCurrency(part, "VES", rate).amount).toBe("30.000,00");
});

test("PAY-04 and PAY-06: what is sent keeps the currency and the rate that was typed", () => {
  const order = { id: "order", owed: "180" };
  const custom = { ...part, currency: "VES" as const, rateKind: "custom" as const, customRate: "305,5" };
  expect(toPayment(custom, "payment", order)).toMatchObject({ amount: "100", rateKind: "custom", rate: "305.5" });
  expect(toPayment(start, "payment", order)).toMatchObject({
    isWhole: true,
    amount: "180",
    rateKind: null,
    rate: null,
  });
  expect(parsePayment(JSON.stringify(custom))).toEqual(custom);
  expect(parsePayment('{"amount":3}')).toBeNull();
});

test("PAY-11 and PAY-12: cancelled payments are seen and do not add up", () => {
  const [one] = samplePayments.payments;
  const payments = [
    { ...one!, paidOn: today },
    { ...one!, paidOn: "2026-12-31", method: "zelle" as const },
    { ...one!, paidOn: today, status: "cancelled" as const },
  ];
  expect(receivedOf(payments)).toEqual({ count: 2, sum: 200 });
  expect(withMethod(payments, "zelle")).toHaveLength(1);
  expect(ofMonth(payments, today)).toHaveLength(2);
});
