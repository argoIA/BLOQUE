import { expect, test } from "vitest";
import { drain, maxTries } from "./drain";
import { type OutboxItem, type SendResult, withRenames } from "./item";
import type { OutboxStore } from "./store";

const done = (materials: { sentId: string; id: string }[] = []): SendResult => ({
  status: "done",
  value: { version: 1, materials, costRises: [], savedAt: 1 },
});

const stockOut = (id: string, savedAt: number, materialId = "garlic"): OutboxItem => ({
  kind: "stock-out",
  id,
  owner: "maria:caracas",
  label: "Salida",
  savedAt,
  tries: 0,
  refusal: null,
  content: { id, materialId, quantity: "1", reason: "damaged", note: null, takenOn: "2026-12-30" },
  draft: { id, materialId, countIn: "measure", amount: "1", reason: "damaged", note: "" },
});

function memory(...initial: OutboxItem[]) {
  let items = initial;
  const store: OutboxStore = {
    all: async () => items.toSorted((a, b) => a.savedAt - b.savedAt),
    put: async (item) => void (items = [...items.filter(({ id }) => id !== item.id), item]),
    remove: async (id) => void (items = items.filter((item) => item.id !== id)),
    finish: async ({ id }, { materials }) =>
      void (items = items.filter((item) => item.id !== id).map((item) => withRenames(item, materials))),
  };
  return { store, left: () => items };
}

function sender(...results: SendResult[]) {
  const sent: OutboxItem[] = [];
  return { sent, send: async (item: OutboxItem) => (sent.push(item), results.shift() ?? done()) };
}

test("INV-32: what was saved is sent once, in order, and leaves the device", async () => {
  const { store, left } = memory(stockOut("second", 2), stockOut("first", 1));
  const { sent, send } = sender();

  expect((await drain(store, send)).stopped).toBeNull();
  await drain(store, send);
  expect(sent.map(({ id }) => id)).toEqual(["first", "second"]);
  expect(left()).toEqual([]);
});

test("INV-32: without connection everything stays and nothing is skipped", async () => {
  const { store, left } = memory(stockOut("first", 1), stockOut("second", 2));
  const { sent, send } = sender({ status: "unsent" });

  expect(await drain(store, send)).toEqual({ sent: [], stopped: "unsent" });
  expect(sent).toHaveLength(1);
  expect(left()).toHaveLength(2);
});

test("INV-32: a refused change keeps its reason, is not sent again and does not stop the rest", async () => {
  const { store, left } = memory(stockOut("first", 1), stockOut("second", 2));
  const { sent, send } = sender({ status: "refused", code: "not_enough_stock", details: { gone: "1" } });

  await drain(store, send);
  await drain(store, send);
  expect(sent).toHaveLength(2);
  expect(left()).toMatchObject([{ id: "first", refusal: { code: "not_enough_stock", details: { gone: "1" } } }]);
});

test("INV-01: when the material already existed, the changes that wait use its id", async () => {
  const { store } = memory(stockOut("first", 1), stockOut("second", 2, "new-garlic"));
  const { sent, send } = sender(done([{ sentId: "new-garlic", id: "garlic" }]));

  await drain(store, send);
  expect(sent[1]).toMatchObject({ content: { materialId: "garlic" }, draft: { materialId: "garlic" } });
});

test("INV-32: a change that keeps failing ends up asking the person", async () => {
  const { store, left } = memory({ ...stockOut("first", 1), tries: maxTries - 2 });
  const { send } = sender({ status: "failed" }, { status: "failed" });

  expect((await drain(store, send)).stopped).toBe("failed");
  expect(left()[0]?.refusal).toBeNull();
  await drain(store, send);
  expect(left()[0]?.refusal?.code).toBe("failed");
});

test("INV-32: with the session closed, the changes wait", async () => {
  const { store, left } = memory(stockOut("first", 1));

  expect((await drain(store, sender({ status: "signed-out" }).send)).stopped).toBe("signed-out");
  expect(left()[0]).toMatchObject({ tries: 0, refusal: null });
});
