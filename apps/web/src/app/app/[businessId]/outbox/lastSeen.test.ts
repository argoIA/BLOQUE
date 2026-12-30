import { expect, test } from "vitest";
import { isOld, lastSeenText } from "./lastSeen";

const now = new Date("2026-12-30T20:00:00Z");

test.each([
  ["2026-12-30T19:10:00Z", "Según la última conexión, hoy a las 15:10."],
  ["2026-12-30T05:05:00Z", "Según la última conexión, hoy a la 1:05."],
  ["2026-12-30T02:30:00Z", "Según la última conexión, ayer a las 22:30."],
  ["2026-12-23T19:10:00Z", "Según la última conexión, el 23 dic a las 15:10."],
])("INV-32: %s is told in the time of Venezuela", (at, text) => {
  expect(lastSeenText(Date.parse(at), now)).toBe(text);
});

test("INV-32: what was read before the connection came back is still old", () => {
  expect(isOld(100_000, 200_000)).toBe(true);
  expect(isOld(200_001, 200_000)).toBe(false);
  expect(isOld(100_000, 0)).toBe(false);
});
