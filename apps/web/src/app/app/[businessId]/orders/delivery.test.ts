import { expect, test } from "vitest";
import { sampleOrders } from "../salesSamples";
import { checkDelivery, deliveryTotal, startDelivery, toDelivery } from "./delivery";

const line = (productId: string, quantity: number, price: string) => ({
  productId,
  quantity,
  price,
  name: productId,
  delivered: null,
});
const lines = [line("small", 10, "1.20"), line("large", 2, "2.50")];
const whole = startDelivery(lines);
const less = { ...whole, isWhole: false, received: { small: "4", large: "0" } };

test("ORD-12: the client owes what was received", () => {
  expect(deliveryTotal(whole, lines)).toBe(17);
  expect(deliveryTotal(less, lines)).toBe(4.8);
  expect(toDelivery(less, lines, sampleOrders.orders[0]!, false)).toEqual({
    version: 1,
    lines: [
      { productId: "small", quantity: 4 },
      { productId: "large", quantity: 0 },
    ],
    method: null,
  });
});

test("ORD-12: nobody receives more than what was ordered, or nothing at all", () => {
  expect(checkDelivery(less, lines, false)).toEqual({ errors: {}, problem: null });
  expect(checkDelivery({ ...less, received: { small: "11", large: "" } }, lines, false).errors).toEqual({
    "amount:small": "Pidió 10. No puede recibir más.",
    "amount:large": "Escribe cuántos recibió. Si no recibió, pon 0.",
  });
  expect(checkDelivery({ ...less, received: { small: "0", large: "0" } }, lines, false).problem).toContain("nada");
});

test("PAY-09: who pays on delivery says how", () => {
  expect(checkDelivery(whole, lines, true).errors).toEqual({ method: "Elige cómo te pagó." });
  expect(checkDelivery({ ...whole, method: "cash" }, lines, true).errors).toEqual({});
});
