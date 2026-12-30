import { globSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "vitest";

const root = dirname(fileURLToPath(import.meta.url));
const pages = globSync("**/page.tsx", { cwd: root }).map((file) => dirname(file));
const read = (page: string, file: string) => readFileSync(join(root, page, file), "utf8");
const boardsIn = (code: string) =>
  [...code.matchAll(/components\/(\w+)";/g)].map(([, name]) => name).filter((name) => name !== "Remember");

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
