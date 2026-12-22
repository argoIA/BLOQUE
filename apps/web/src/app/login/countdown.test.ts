import { describe, expect, it } from "vitest";
import { countdownDigits, secondsLeft } from "./countdown";

describe("TEAM-03 · secondsLeft", () => {
  it("counts from the moment the code was sent", () => {
    expect(secondsLeft(1_000, 1_000)).toBe(60);
    expect(secondsLeft(1_000, 19_000)).toBe(42);
    expect(secondsLeft(1_000, 60_999)).toBe(1);
  });

  it("stays between 0 and 60", () => {
    expect(secondsLeft(1_000, 90_000)).toBe(0);
    expect(secondsLeft(90_000, 1_000)).toBe(60);
  });
});

describe("countdownDigits", () => {
  it("splits the time into the digits shown", () => {
    expect(countdownDigits(60)).toEqual({ minutes: 1, tens: 0, units: 0 });
    expect(countdownDigits(42)).toEqual({ minutes: 0, tens: 4, units: 2 });
    expect(countdownDigits(9)).toEqual({ minutes: 0, tens: 0, units: 9 });
  });
});
