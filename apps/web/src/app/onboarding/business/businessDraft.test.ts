import { expect, test } from "vitest";
import { parseDraft } from "./businessDraft";

const empty = { id: "new-id", name: "", legalName: "", taxId: "", fiscalAddress: "" };

test("TEAM-33: without a draft, the form starts empty", () => {
  expect(parseDraft(null, "new-id")).toEqual(empty);
});

test("TEAM-08 and TEAM-33: a draft keeps what was written and its id", () => {
  const draft = { ...empty, id: "saved-id", name: "Distribuidora Caracas" };
  expect(parseDraft(JSON.stringify(draft), "new-id")).toEqual(draft);
});

test.each(["{", "3", '{"name":5,"other":"x"}'])("TEAM-33: a broken draft (%s) starts empty", (saved) => {
  expect(parseDraft(saved, "new-id")).toEqual(empty);
});
