import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { type ComponentType, createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, expect, test, vi } from "vitest";
import { NoticeProvider } from "./components/NoticeProvider";
import { keepPage, type LastPage } from "./lastPages";
import { OutboxContext, type Seen } from "./outbox/useOutbox";
import { sampleOrders, samplePayments, sampleSale } from "./salesSamples";
import { sampleClients, sampleHome, sampleProducts, sampleStock, sampleSuppliers, sampleTeam } from "./samples";
import { ViewerContext } from "./useViewer";

const place = vi.hoisted(() => ({ path: "/app/b" }));
vi.mock("next/navigation", () => ({
  usePathname: () => place.path,
  useRouter: () => ({}),
  useParams: () => ({
    materialId: "sample-0",
    supplierId: "sample-0",
    productId: "sample-0",
    clientId: "sample-0",
    orderId: "sample-0",
    paymentId: "sample-0",
    stockOutId: "sample",
  }),
  useSearchParams: () => new URLSearchParams(),
  useSelectedLayoutSegments: () => [],
}));

const root = dirname(fileURLToPath(import.meta.url));
const pages = globSync("**/page.tsx", { cwd: root }).map((file) => dirname(file));
const layouts = globSync("**/loading.tsx", { cwd: root }).map((file) => dirname(file));
const read = (page: string, file: string) => readFileSync(join(root, page, file), "utf8");
const boardsIn = (code: string) =>
  [...code.matchAll(/components\/(\w+)";/g)].map(([, name]) => name).filter((name) => name !== "Remember");

const parts: Seen[] = [
  { stock: sampleStock },
  { suppliers: sampleSuppliers },
  { products: sampleProducts },
  { clients: sampleClients },
  { orders: sampleOrders },
  { sale: sampleSale },
  { payments: samplePayments },
];
const seenBefore: Seen[] = [{}, ...parts, Object.assign({}, ...parts)];
const team: LastPage = { name: "team", page: { business: { id: "b", name: "Bloque" }, ...sampleTeam("owner") } };
const home: LastPage = { name: "home", page: { ...sampleHome, firstName: "Ana" } };

async function draw(page: string, role: "owner" | "seller", seen: Seen) {
  const { default: Page } = (await import(join(root, page, "loading.tsx"))) as { default: ComponentType };
  const outbox = { businessId: "b", userId: "u", items: [], sent: [], news: [], held: null, seen, freshFrom: 0 };
  const viewer = { firstName: "Ana", businessName: "Bloque", role, view: "cards" as const };
  return renderToString(
    createElement(
      OutboxContext,
      { value: outbox as never },
      createElement(ViewerContext, { value: viewer }, createElement(NoticeProvider, null, createElement(Page))),
    ),
  );
}

beforeEach(() => {
  place.path = "/app/b";
});

test("there are pages to compare", () => {
  expect(pages.length).toBeGreaterThan(10);
});

test.each(pages)("%s waits with the same components that it shows", (page) => {
  const loading = read(page, "loading.tsx");
  const boards = boardsIn(read(page, "page.tsx"));

  expect(boards.length).toBeGreaterThan(0);
  expect(boardsIn(loading)).toEqual(expect.arrayContaining(boards));
  expect(loading).not.toContain("className");
});

test.each(layouts)("%s waits only for its own page", (layout) => {
  expect(pages.filter((page) => join(page, "/").startsWith(join(layout, "/")))).toEqual([layout]);
});

test.each(pages)("%s can wait whatever has been seen before", async (page) => {
  for (const [index, last] of [undefined, team, home].entries()) {
    place.path = `/app/b/${index}`;
    if (last) keepPage(`u:${place.path}`, last);
    for (const role of ["owner", "seller"] as const) {
      for (const seen of seenBefore) expect(await draw(page, role, seen)).toContain("<h1");
    }
  }
});

test("the team waits with the team seen before", async () => {
  keepPage(`u:${place.path}`, {
    name: "team",
    page: {
      business: { id: "b", name: "Bloque" },
      members: [{ ...sampleTeam("owner").members[0]!, firstName: "Rosa" }],
      invitations: [],
    },
  });
  expect(await draw("team", "owner", {})).toContain("Rosa");
});
