import i18next from "i18next";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { ContinuingQuest } from "@/engine/insight";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const i18n = vi.hoisted(() => ({ t: (key: string, _options?: object): string => key }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string, options?: object) => i18n.t(key, options) }),
}));

const { useMilestoneText } = await import("../useMilestoneText");

const instance = i18next.createInstance();

beforeAll(async () => {
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng: "pt-BR",
    fallbackLng: "pt-BR",
    interpolation: { escapeValue: false },
    initAsync: false,
  });
  i18n.t = instance.t.bind(instance) as unknown as typeof i18n.t;
});

describe("useMilestoneText: corpo do fim do ciclo com quests em formação", () => {
  it("fala do resto em formação, em pt-BR", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useMilestoneText();

    expect(text.cycleBody(1, true)).toBe(
      "1 hábito formado. O resto ainda está em formação, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.",
    );
    expect(text.cycleBody(3, true)).toBe(
      "3 hábitos formados. O resto ainda está em formação, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.",
    );
    expect(text.cycleBody(0, true)).toBe(
      "Nenhum hábito se formou ainda, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.",
    );
  });

  it("fala do resto em formação, em en", async () => {
    await instance.changeLanguage("en");
    const text = useMilestoneText();

    expect(text.cycleBody(1, true)).toBe(
      "1 habit formed. The rest are still forming, and that's fine: a habit takes 4 to 335 days to become automatic.",
    );
    expect(text.cycleBody(3, true)).toBe(
      "3 habits formed. The rest are still forming, and that's fine: a habit takes 4 to 335 days to become automatic.",
    );
    expect(text.cycleBody(0, true)).toBe(
      "No habit has formed yet, and that's fine: a habit takes 4 to 335 days to become automatic.",
    );
  });
});

describe("useMilestoneText: corpo do fim do ciclo sem quest em formação", () => {
  it("não fala de resto em formação, em pt-BR", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useMilestoneText();

    expect(text.cycleBody(1, false)).toBe(
      "1 hábito formado. Um hábito leva de 4 a 335 dias para virar automático, e este chegou lá.",
    );
    expect(text.cycleBody(3, false)).toBe(
      "3 hábitos formados. Um hábito leva de 4 a 335 dias para virar automático, e estes chegaram lá.",
    );
  });

  it("não fala de resto em formação, em en", async () => {
    await instance.changeLanguage("en");
    const text = useMilestoneText();

    expect(text.cycleBody(1, false)).toBe(
      "1 habit formed. A habit takes 4 to 335 days to become automatic, and this one got there.",
    );
    expect(text.cycleBody(3, false)).toBe(
      "3 habits formed. A habit takes 4 to 335 days to become automatic, and these got there.",
    );
  });

  it("com zero formados, mantém o corpo sem menção ao resto", async () => {
    await instance.changeLanguage("pt-BR");
    expect(useMilestoneText().cycleBody(0, false)).toBe(
      "Nenhum hábito se formou ainda, e tudo bem: um hábito leva de 4 a 335 dias para virar automático.",
    );

    await instance.changeLanguage("en");
    expect(useMilestoneText().cycleBody(0, false)).toBe(
      "No habit has formed yet, and that's fine: a habit takes 4 to 335 days to become automatic.",
    );
  });
});

describe("useMilestoneText: esteira em formação no fim do ciclo", () => {
  const treadmill: ContinuingQuest = {
    questId: "treadmill",
    goalDisplay: { kind: "session" },
    goal: 30,
    session: { minutes: 30, speedKmh: 5.4 },
    frequency: 4,
  };

  it("mostra a sessão atingida com tempo, velocidade e distância, em pt-BR", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useMilestoneText().inProgressItem(treadmill)).toBe(
      "Esteira em casa · 30 min a 5,4 km/h (≈ 2,7 km) · 4× por semana",
    );
  });

  it("mostra a sessão atingida com tempo, velocidade e distância, em en", async () => {
    await instance.changeLanguage("en");

    expect(useMilestoneText().inProgressItem(treadmill)).toBe(
      "Home treadmill · 30 min at 5.4 km/h (≈ 2.7 km) · 4× per week",
    );
  });
});
