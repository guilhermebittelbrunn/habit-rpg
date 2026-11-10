import { describe, expect, it } from "vitest";
import { meanSleepHours } from "@/health/sleep";

describe("sono da semana (R172)", () => {
  it("duas noites de 7 h e 6 h dão 6,5", () => {
    expect(
      meanSleepHours([
        { start: "2026-11-09T23:00:00", end: "2026-11-10T06:00:00" },
        { start: "2026-11-11T00:30:00", end: "2026-11-11T06:30:00" },
      ]),
    ).toBe(6.5);
  });

  it("duas sessões na mesma noite somam", () => {
    expect(
      meanSleepHours([
        { start: "2026-11-09T23:00:00", end: "2026-11-10T03:00:00" },
        { start: "2026-11-10T03:30:00", end: "2026-11-10T06:30:00" },
      ]),
    ).toBe(7);
  });

  it("sem sessão é null", () => {
    expect(meanSleepHours([])).toBeNull();
  });
});
