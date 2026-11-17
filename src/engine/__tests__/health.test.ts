import { describe, expect, it } from "vitest";
import { MEASURED_HEALTH_SOURCES } from "@/engine/constants";
import {
  isMeasuredHealthSource,
  measuredBaseline,
  measuredSleepHours,
  measuredWakeTime,
} from "@/engine/health";
import { buildPlan } from "@/engine/planner";
import { buildProfile } from "@/engine/profile";
import { deriveSignals } from "@/engine/questionnaire";
import type { HealthDataSource } from "@/engine/types";
import { answersBuilder, baselineBuilder } from "./fixtures/builders";

describe("HS-R1: só leitura do Apple Health conta como medida", () => {
  it("a única fonte medida é o Apple Health", () => {
    expect(MEASURED_HEALTH_SOURCES).toEqual(["appleHealth"]);
  });

  it.each([
    ["appleHealth", true],
    ["simulated", false],
    [null, false],
  ] as const)("a fonte %s conta como medida: %s", (source, measured) => {
    expect(isMeasuredHealthSource(source)).toBe(measured);
  });

  it("o baseline simulado ou sem fonte é descartado; o do Apple Health passa inteiro", () => {
    const baseline = baselineBuilder();

    expect(measuredBaseline(baseline, "simulated")).toBeNull();
    expect(measuredBaseline(baseline, null)).toBeNull();
    expect(measuredBaseline(baseline, "appleHealth")).toBe(baseline);
    expect(measuredBaseline(null, "appleHealth")).toBeNull();
  });

  it("a mediana de acordar simulada ou sem fonte é descartada", () => {
    expect(measuredWakeTime({ medianWakeTime: "06:40", healthSource: "simulated" })).toBeNull();
    expect(measuredWakeTime({ medianWakeTime: "06:40", healthSource: null })).toBeNull();
    expect(measuredWakeTime({ medianWakeTime: "06:40", healthSource: "appleHealth" })).toBe("06:40");
  });

  it("o sono da semana simulado ou sem fonte é descartado", () => {
    expect(measuredSleepHours(5, "simulated")).toBeNull();
    expect(measuredSleepHours(5, null)).toBeNull();
    expect(measuredSleepHours(5, "appleHealth")).toBe(5);
    expect(measuredSleepHours(null, "appleHealth")).toBeNull();
  });
});

describe("HS-R9: dado simulado não muda o perfil nem o plano", () => {
  // Answers that would react to every health reading: wake earlier (S2/S3), Body focus, a few workouts (B2).
  const answers = answersBuilder({
    A1: "sad",
    A2: ["health", "mental"],
    B1: ["conditioning"],
    B2: "days_1",
    B3: "no_time",
    B4: ["knee"],
    B5: ["none"],
    C1: ["anxiety"],
    C2: ["phone"],
    S1: "poor",
    S2: "wake_earlier",
    S3: "between_6_7",
  });

  function profileAndPlan(healthSource: HealthDataSource | null, withReading: boolean) {
    const signals = deriveSignals(answers);
    const baseline = withReading
      ? baselineBuilder({ avgDailySteps: 4200, workoutsPerWeek: 4.5, avgSleepHours: 5.8 })
      : null;
    const profile = buildProfile({ signals, baseline, healthSource });
    const plan = buildPlan({
      signals,
      profile,
      baseline,
      healthSource,
      medianWakeTime: withReading ? "08:50" : null,
      startDate: "2026-11-09",
    });
    return { profile, plan };
  }

  it("as mesmas respostas com leitura simulada dão o mesmo perfil e o mesmo plano que sem leitura", () => {
    expect(profileAndPlan("simulated", true)).toEqual(profileAndPlan(null, false));
  });

  it("a mesma leitura vinda do Apple Health muda o perfil e o plano", () => {
    const measured = profileAndPlan("appleHealth", true);
    const answersOnly = profileAndPlan(null, false);

    expect(measured.profile).not.toEqual(answersOnly.profile);
    expect(measured.plan).not.toEqual(answersOnly.plan);
  });
});
