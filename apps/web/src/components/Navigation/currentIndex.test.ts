import { expect, test } from "vitest";
import { currentIndex } from "./currentIndex";

const hrefs = ["/app/caracas", "/app/caracas/team"];

test("TEAM-36: each section marks itself", () => {
  expect(currentIndex(hrefs, "/app/caracas")).toBe(0);
  expect(currentIndex(hrefs, "/app/caracas/team")).toBe(1);
});

test("TEAM-36: a page inside a section keeps that section marked", () => {
  expect(currentIndex(hrefs, "/app/caracas/team/luis")).toBe(1);
});

test("TEAM-36: another business marks nothing", () => {
  expect(currentIndex(hrefs, "/app/caracas-2")).toBe(-1);
});
