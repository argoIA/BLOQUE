import { expect, test } from "vitest";
import type { StockOutDraft } from "./inventory/stockOut";
import { newItem } from "./outbox/item";
import { projected } from "./outbox/projected";
import { type Home, homeForOwner, homeForSeller } from "./home";

type Team = Parameters<typeof homeForOwner>[0];
type Stock = Parameters<typeof homeForOwner>[1];

const maria = { you: true, role: "owner" as const };
const luis = { you: false, role: "seller" as const };
const invitation = (id: string, state: "current" | "expired" | "failed") => ({ id, email: `${id}@x.com`, state });
const material = (name: string, stock: string, isLow: boolean, status: "active" | "archived" = "active") => ({
  id: name,
  name,
  measure: "kg" as const,
  status,
  stock,
  isLow,
});
const alone: Team = { members: [maria], invitations: [] };
const together: Team = { members: [maria, luis], invitations: [] };
const full: Stock = { materials: [material("Ajo", "50", false)], products: [{ status: "active" }] };
const idsOf = (home: Home) => ("items" in home ? home.items.map(({ id, to }) => `${id} > ${to}`) : home.title);

test("TEAM-36: a new owner is asked to load the inventory and to invite the team", () => {
  expect(idsOf(homeForOwner(alone, { materials: [], products: [] }))).toEqual(["load > inventory/new", "invite > team"]);
});

test("TEAM-36: with materials and no products, the next step is the first product", () => {
  expect(idsOf(homeForOwner(together, { ...full, products: [] }))).toEqual(["create > products/new"]);
});

test("TEAM-36: failed invitations go first, then the expired ones and the materials running low", () => {
  const invitations = [invitation("ana", "expired"), invitation("luis", "current"), invitation("rosa", "failed")];
  const materials = [material("Cebolla", "0", true), material("Ajo", "5", true), material("Malla", "0", true, "archived")];

  expect(homeForOwner({ members: [maria], invitations }, { ...full, materials })).toMatchObject({
    title: "Por atender (4)",
    items: [
      { id: "rosa", tone: "error", isEmail: true, to: "team" },
      { id: "ana", tone: "warning", to: "team" },
      { title: "Cebolla: se acabó", to: "inventory/Cebolla" },
      { title: "Ajo: queda poco", text: "Tienes 5\u00a0kg.", to: "inventory/Ajo" },
    ],
  });
});

test("TEAM-36: many materials running low become one line", () => {
  const materials = ["A", "B", "C", "D"].map((name) => material(name, "1", true));

  expect(homeForOwner(together, { ...full, materials })).toMatchObject({
    title: "Por atender (1)",
    items: [{ title: "Queda poco de 4 insumos", to: "inventory" }],
  });
});

test.each([
  ["with a team", together],
  ["waiting for a current invitation", { members: [maria], invitations: [invitation("luis", "current")] }],
])("TEAM-36: an owner %s has nothing to attend to", (_, team) => {
  expect(homeForOwner(team, full)).toEqual({ title: "Todo en orden", text: "No tienes nada por atender." });
});

test("TEAM-36: a seller sees the orders, the clients, the payments, the products, the inventory and the team", () => {
  expect(idsOf(homeForSeller("Distribuidora Caracas"))).toEqual(["orders > orders", "clients > clients", "payments > payments", "products > products", "inventory > inventory", "team > team"]);
});

test("INV-32: what is waiting to be sent counts for the materials running low", () => {
  const garlic = {
    ...material("Ajo", "50", false),
    stockAfterPurchase: "50",
    version: 1,
    lowStockAt: "20",
    reserved: "0",
    averageCost: "1",
    stockValue: "50",
    packaging: "sack" as const,
    content: "10",
  };
  const content = { id: "s", materialId: "Ajo", quantity: "40", reason: "damaged" as const, note: null, takenOn: "2026-12-30" };
  const taken = newItem("o", "Ajo", { kind: "stock-out", content, draft: {} as StockOutDraft }, 1);
  const materials = projected({ materials: [garlic], saved: [], at: 0 }, { items: [taken], sent: [], held: null });

  expect(homeForOwner(together, { ...full, materials })).toMatchObject({
    items: [{ title: "Ajo: queda poco", text: "Tienes 10\u00a0kg.", to: "inventory/Ajo" }],
  });
});
