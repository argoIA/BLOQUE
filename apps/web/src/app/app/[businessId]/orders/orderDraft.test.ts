import { expect, test } from "vitest";
import {
  checkOrder,
  onlySold,
  parseOrder,
  rowsOf,
  sellableFor,
  shortErrors,
  shortText,
  sumRows,
  toLines,
} from "./orderDraft";

const small = { id: "small", name: "Malla 100 g", price: "1.20", available: 40 };
const large = { id: "large", name: "Malla 250 g", price: "2.50", available: null };
const products = [small, large];
const rows = (...lines: [string, string][]) =>
  rowsOf({ lines: lines.map(([productId, amount]) => ({ productId, amount })) }, products);

test("ORD-02: products that are no longer sold are left out", () => {
  const draft = {
    lines: [
      { productId: "small", amount: "1" },
      { productId: "gone", amount: "2" },
    ],
  };
  expect(onlySold(draft, products).lines).toEqual([{ productId: "small", amount: "1" }]);
});

test("ORD-01 and ORD-06: each product needs an amount that is available", () => {
  expect(checkOrder(rows(["small", "40"], ["large", "9000"]))).toEqual({});
  expect(checkOrder(rows(["small", "41"], ["large", ""]))).toEqual({
    "amount:small": "Solo alcanza para 40.",
    "amount:large": "Escribe cuántos lleva.",
  });
});

test("ORD-04: the order sends the prices that were seen", () => {
  const order = rows(["small", "3"]);
  expect(sumRows(order)).toBe(3.6);
  expect(toLines(order)).toEqual([{ productId: "small", quantity: 3, price: "1.20" }]);
});

test("ORD-06: the server says for how many there is enough", () => {
  const details = { lines: [{ productId: "small", name: "Malla 100 g", max: "0" }] };
  expect(shortErrors(details)).toEqual({ "amount:small": "No queda para vender." });
  expect(shortText(details)).toBe("Malla 100 g: no queda.");
});

test("ORD-10: what the order had set apart can be used to correct it, at its own price", () => {
  const lines = [{ productId: "small", name: "Malla 100 g", quantity: 10, delivered: null, price: "1.00" }];
  expect(sellableFor(products, { lines })).toEqual([{ ...small, price: "1.00", available: 50 }, large]);
});

test("ORD-08: a draft that was changed by hand is not used", () => {
  const draft = { lines: [{ productId: "small", amount: "3" }] };
  expect(parseOrder(JSON.stringify(draft))).toEqual(draft);
  for (const saved of [null, "{", "{}", '{"lines":[{"productId":"small","amount":"-1"}]}']) {
    expect(parseOrder(saved)).toBeNull();
  }
});
