import { expect, test } from "vitest";
import type { Queue } from "../outbox/projected";
import { sellable } from "./useSale";

const product = { id: "small", name: "Malla", price: "1.20", available: 40, status: "active" };
const sale = { at: 10, products: [product, { ...product, id: "old", status: "archived" }] } as never;
const order = { id: "order", kind: "order", refusal: null, content: { lines: [{ productId: "small", quantity: 15 }] } };
const queue = (changes: object) => ({ items: [], sent: [], held: null, ...changes }) as unknown as Queue;
const left = (changes: object) => sellable(sale, queue(changes)).map(({ available }) => available);

test("ORD-02: only what is sold can be ordered", () => {
  expect(sellable(sale, queue({})).map(({ id }) => id)).toEqual(["small"]);
});

test("ORD-08: orders waiting to be sent leave less to sell", () => {
  expect(left({ items: [order] })).toEqual([25]);
  expect(left({ items: [{ ...order, refusal: { code: "not_enough" } }] })).toEqual([40]);
  expect(left({ items: [order], held: "order" })).toEqual([40]);
});

test("ORD-08: an order that arrived counts once, until the page is fresh", () => {
  expect(left({ items: [order], sent: [{ item: order, savedAt: 11 }] })).toEqual([25]);
  expect(left({ items: [order], sent: [{ item: order, savedAt: 9 }] })).toEqual([40]);
});

test("ORD-06: a purchase waiting to be sent leaves the limit to the server", () => {
  expect(left({ items: [{ id: "purchase", kind: "purchase", refusal: null }] })).toEqual([null]);
});
