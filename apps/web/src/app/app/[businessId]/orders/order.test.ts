import type { Order } from "@bloque/api/types";
import { expect, test } from "vitest";
import { sampleOrders } from "../salesSamples";
import { dueText, isPartlyPaid, matches, sortOrders, stateOf, sumOf } from "./order";

const today = "2027-01-01";
const order = (changes: Partial<Order>): Order => ({ ...sampleOrders.orders[0]!, ...changes });
const pending = order({ id: "pending", status: "pending", deliveredOn: null, dueOn: null, createdOn: "2026-12-30" });
const late = order({ id: "late", dueOn: "2026-12-27", owed: "200" });
const dueToday = order({ id: "today", dueOn: today, owed: "0.1" });
const paid = order({ id: "paid", dueOn: "2026-12-20", owed: "0", paid: "100", paidOn: "2026-12-28" });
const cancelled = order({ id: "cancelled", status: "cancelled", dueOn: null, cancelledOn: "2026-12-31" });

test("PAY-10: an order is late the day after it is due", () => {
  expect([pending, late, dueToday, paid, cancelled].map((each) => stateOf(each, today))).toEqual([
    "pending",
    "late",
    "soon",
    "paid",
    "cancelled",
  ]);
});

test.each([
  ["2026-12-27", "Venció hace 5 días"],
  ["2026-12-31", "Venció ayer"],
  ["2027-01-01", "Vence hoy"],
  ["2027-01-02", "Vence mañana"],
  ["2027-01-16", "Vence en 15 días"],
])("ORD-16: an order due on %s says %s", (dueOn, text) => {
  expect(dueText(dueOn, today)).toBe(text);
});

test("ORD-16 and PAY-11: what waits goes first, then what is most overdue", () => {
  const sorted = sortOrders([cancelled, paid, dueToday, late, pending], today);
  expect(sorted.map(({ id }) => id)).toEqual(["pending", "late", "today", "paid", "cancelled"]);
});

test("ORD-17: the filters split the orders and leave the cancelled ones in all", () => {
  const orders = [pending, late, dueToday, paid, cancelled];
  const inside = (filter: Parameters<typeof matches>[1]) =>
    orders.filter((each) => matches(each, filter, today)).map(({ id }) => id);
  expect(inside("all")).toHaveLength(5);
  expect(inside("pending")).toEqual(["pending"]);
  expect(inside("owed")).toEqual(["late", "today"]);
  expect(inside("paid")).toEqual(["paid"]);
});

test("PAY-05: only an order with something paid and something owed is partly paid", () => {
  expect(isPartlyPaid({ paid: "0", owed: "10" })).toBe(false);
  expect(isPartlyPaid({ paid: "5", owed: "5" })).toBe(true);
  expect(isPartlyPaid({ paid: "10", owed: "0" })).toBe(false);
});

test("money adds up without losing cents", () => {
  expect(sumOf(["0.1", "0.2"])).toBe(0.3);
});
