import { afterEach, describe, expect, it, vi } from "vitest";
import { getHealthProvider } from "@/health";
import {
  MOCK_HEALTH_SCENARIOS,
  MockHealthProvider,
  parseMockHealthScenario,
} from "@/health/MockHealthProvider";
import { meanSleepHours } from "@/health/sleep";

const DAY = "2026-11-09";

describe("MockHealthProvider", () => {
  it("devolve o mesmo resumo para a mesma data", async () => {
    const first = await new MockHealthProvider("typical").getDailySummary(DAY);
    const second = await new MockHealthProvider("typical").getDailySummary(DAY);

    expect(first).toEqual(second);
    expect(first.steps).not.toBeNull();
  });

  it("devolve o mesmo baseline para a mesma janela", async () => {
    const provider = new MockHealthProvider("typical");

    const baseline = await provider.getBaseline(14, DAY);

    expect(baseline).toEqual(await provider.getBaseline(14, DAY));
    expect(baseline.avgDailySteps).toBeGreaterThan(0);
    expect(baseline.sleep?.medianBedtime).toMatch(/^\d{2}:\d{2}$/);
    expect(baseline.sleep?.medianWakeTime).toMatch(/^\d{2}:\d{2}$/);
  });

  it("devolve uma sessão de sono por noite no intervalo", async () => {
    const sleep = await new MockHealthProvider("typical").getSleep({ from: "2026-11-01", to: "2026-11-07" });

    expect(sleep).toHaveLength(7);
    expect(sleep[0]?.start.startsWith("2026-10-31T")).toBe(true);
    expect(sleep[0]?.end.startsWith("2026-11-01T")).toBe(true);
  });

  it.each([0, -3])("com janela de %i dias devolve o baseline vazio sem lançar", async (days) => {
    expect(await new MockHealthProvider("typical").getBaseline(days, DAY)).toEqual({
      days,
      until: DAY,
      avgDailySteps: null,
      workoutsPerWeek: null,
      avgSleepHours: null,
      sleep: null,
    });
  });

  it("com janela de 1 dia a média de passos é a do próprio dia", async () => {
    const provider = new MockHealthProvider("typical");

    const baseline = await provider.getBaseline(1, DAY);

    expect(baseline.avgDailySteps).toBe((await provider.getDailySummary(DAY)).steps);
  });

  it("a janela atravessa a virada de mês e de ano contando os dias certos", async () => {
    const provider = new MockHealthProvider("typical");
    const summaries = await Promise.all(
      ["2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02"].map((day) => provider.getDailySummary(day)),
    );
    const expectedAverage = Math.round(
      summaries.reduce((sum, summary) => sum + (summary.steps ?? 0), 0) / summaries.length,
    );

    expect((await provider.getBaseline(4, "2026-01-02")).avgDailySteps).toBe(expectedAverage);
  });

  it("no cenário noSleep não devolve sono e o baseline tem sleep nulo, mas mantém a atividade", async () => {
    const provider = new MockHealthProvider("noSleep");

    expect(await provider.getSleep({ from: "2026-11-01", to: DAY })).toEqual([]);
    const baseline = await provider.getBaseline(14, DAY);
    expect(baseline.sleep).toBeNull();
    expect(baseline.avgDailySteps).not.toBeNull();
  });

  it("no cenário noData devolve tudo nulo ou vazio sem lançar", async () => {
    const provider = new MockHealthProvider("noData");

    expect(await provider.getDailySummary(DAY)).toEqual({
      date: DAY,
      steps: null,
      distanceKm: null,
      waterMl: null,
      mindfulMinutes: null,
      workouts: [],
    });
    expect(await provider.getBaseline(14, DAY)).toEqual({
      days: 14,
      until: DAY,
      avgDailySteps: null,
      workoutsPerWeek: null,
      avgSleepHours: null,
      sleep: null,
    });
    expect(await provider.getSleep({ from: "2026-11-01", to: DAY })).toEqual([]);
  });

  it("no cenário denied não grava mindfulness e se comporta como sem dados", async () => {
    const provider = new MockHealthProvider("denied");

    expect(await provider.writeMindfulSession({ start: `${DAY}T07:00:00`, minutes: 5 })).toBe(false);
    expect((await provider.getDailySummary(DAY)).steps).toBeNull();
  });

  it("grava mindfulness quando a permissão existe", async () => {
    expect(
      await new MockHealthProvider("noData").writeMindfulSession({ start: `${DAY}T07:00:00`, minutes: 5 }),
    ).toBe(true);
  });

  it("avisa os inscritos e para de avisar depois de cancelar", () => {
    const provider = new MockHealthProvider();
    let calls = 0;
    const unsubscribe = provider.subscribe(() => {
      calls++;
    });

    provider.simulateChange();
    unsubscribe();
    provider.simulateChange();

    expect(calls).toBe(1);
  });

  it("R140: a média de sono fica entre 6 e 10 h no cenário typical, com 1 casa", async () => {
    const baseline = await new MockHealthProvider("typical").getBaseline(30, DAY);

    expect(baseline.avgSleepHours).toBeGreaterThanOrEqual(6);
    expect(baseline.avgSleepHours).toBeLessThanOrEqual(10);
    expect(Number.isInteger((baseline.avgSleepHours ?? 0) * 10)).toBe(true);
  });

  it("R140: typical devolve a mesma média de sono para a mesma janela", async () => {
    const provider = new MockHealthProvider("typical");

    expect((await provider.getBaseline(30, DAY)).avgSleepHours).toBe(
      (await new MockHealthProvider("typical").getBaseline(30, DAY)).avgSleepHours,
    );
  });

  it("R140: a média de sono de 1 dia é a duração da sessão daquela noite", async () => {
    const provider = new MockHealthProvider("typical");
    const [session] = await provider.getSleep({ from: DAY, to: DAY });
    if (!session) throw new Error("expected a sleep session");
    const hours = (Date.parse(session.end) - Date.parse(session.start)) / 3_600_000;

    expect((await provider.getBaseline(1, DAY)).avgSleepHours).toBe(Math.round(hours * 10) / 10);
  });

  it.each(["noSleep", "noData", "denied"] as const)(
    "R140: %s devolve avgSleepHours nulo",
    async (scenario) => {
      expect((await new MockHealthProvider(scenario).getBaseline(30, DAY)).avgSleepHours).toBeNull();
    },
  );

  it("toda noite do shortSleep fica abaixo de 7 h e termina no dia do acordar", async () => {
    const sessions = await new MockHealthProvider("shortSleep").getSleep({
      from: "2026-11-01",
      to: "2026-11-30",
    });

    expect(sessions).toHaveLength(30);
    for (const session of sessions) {
      const hours = (Date.parse(session.end) - Date.parse(session.start)) / 3_600_000;
      expect(hours).toBeLessThan(7);
      expect(hours).toBeGreaterThan(0);
      expect(session.start.slice(0, 10)).toBe(session.end.slice(0, 10));
    }
  });

  it("shortSleep mantém a atividade e o baseline com sono abaixo de 7 h", async () => {
    const baseline = await new MockHealthProvider("shortSleep").getBaseline(14, DAY);

    expect(baseline.avgDailySteps).not.toBeNull();
    expect(baseline.avgSleepHours).toBeLessThan(7);
    expect(baseline.sleep?.medianBedtime).toMatch(/^0[01]:\d{2}$/);
  });

  it("a semana do typical tem média de sono a partir de 7 h", async () => {
    const sessions = await new MockHealthProvider("typical").getSleep({
      from: "2026-11-09",
      to: "2026-11-15",
    });

    expect(meanSleepHours(sessions)).toBeGreaterThanOrEqual(7);
  });

  it("parseMockHealthScenario aceita os 5 cenários e cai em noData sem a variável ou com valor desconhecido", () => {
    expect(MOCK_HEALTH_SCENARIOS).toHaveLength(5);
    for (const scenario of MOCK_HEALTH_SCENARIOS) expect(parseMockHealthScenario(scenario)).toBe(scenario);
    expect(parseMockHealthScenario("shortSleep")).toBe("shortSleep");
    expect(parseMockHealthScenario(undefined)).toBe("noData");
    expect(parseMockHealthScenario("")).toBe("noData");
    expect(parseMockHealthScenario("NODATA")).toBe("noData");
    expect(parseMockHealthScenario("typo")).toBe("noData");
  });

  it("diz que os dados são simulados em todos os cenários", () => {
    for (const scenario of MOCK_HEALTH_SCENARIOS) {
      expect(new MockHealthProvider(scenario).source).toBe("simulated");
    }
  });

  it("o provider padrão é o simulado", () => {
    expect(getHealthProvider().source).toBe("simulated");
  });

  describe("provider do app sem a variável de ambiente", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
      vi.resetModules();
    });

    it("começa sem nenhum dado de saúde", async () => {
      vi.stubEnv("EXPO_PUBLIC_MOCK_HEALTH_SCENARIO", undefined);
      vi.resetModules();
      const { getHealthProvider: freshProvider } = await import("@/health");
      const provider = freshProvider();

      expect(await provider.getBaseline(30, DAY)).toEqual({
        days: 30,
        until: DAY,
        avgDailySteps: null,
        workoutsPerWeek: null,
        avgSleepHours: null,
        sleep: null,
      });
      expect(await provider.getSleep({ from: "2026-11-01", to: "2026-11-07" })).toEqual([]);
      expect((await provider.getDailySummary(DAY)).steps).toBeNull();
    });

    it("com a variável ligada em typical devolve os números simulados", async () => {
      vi.stubEnv("EXPO_PUBLIC_MOCK_HEALTH_SCENARIO", "typical");
      vi.resetModules();
      const { getHealthProvider: freshProvider } = await import("@/health");

      expect((await freshProvider().getBaseline(30, DAY)).avgDailySteps).toBeGreaterThan(0);
    });
  });
});
