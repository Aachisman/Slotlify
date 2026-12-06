import { describe, it, expect } from "vitest";
import { timeToMinutes, minutesToTime } from "../../src/utils/time.js";

describe("time helpers", () => {
  it("converts a clock time to minutes since midnight", () => {
    expect(timeToMinutes("00:00")).toBe(0);
    expect(timeToMinutes("09:30")).toBe(570);
    expect(timeToMinutes("09:30:00")).toBe(570); // PostgreSQL TIME format
  });

  it("converts minutes back to a clock time", () => {
    expect(minutesToTime(0)).toBe("00:00");
    expect(minutesToTime(570)).toBe("09:30");
    expect(minutesToTime(1439)).toBe("23:59");
  });
});
