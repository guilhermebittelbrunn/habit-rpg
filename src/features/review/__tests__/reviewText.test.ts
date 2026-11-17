import i18next from "i18next";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { ReviewCard, WeekGoalView } from "@/engine/types";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const i18n = vi.hoisted(() => ({ t: (key: string, _options?: object): string => key }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string, options?: object) => i18n.t(key, options) }),
}));

const { useReviewText } = await import("../useReviewText");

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

function view(overrides: Partial<WeekGoalView> = {}): WeekGoalView {
  return { goal: 30, frequency: 3, minimalPhase: false, session: null, ...overrides };
}

function treadmillCard(current: WeekGoalView, next: WeekGoalView | null): ReviewCard {
  return {
    questId: "treadmill",
    outcome: "advance",
    done: 3,
    scheduled: 3,
    percent: 100,
    goalDisplay: { kind: "session" },
    current,
    next,
    advanceHold: null,
    newDay: null,
    goalRaised: true,
    askToChange: false,
    swapOptions: [],
  };
}

describe("useReviewText: sessão da esteira", () => {
  it("na fase de velocidade, agora e a próxima semana mostram tempo, velocidade e distância", async () => {
    await instance.changeLanguage("pt-BR");
    const card = treadmillCard(
      view({ session: { minutes: 30, speedKmh: 4.8 } }),
      view({ session: { minutes: 30, speedKmh: 5.1 } }),
    );
    const text = useReviewText();

    expect(text.now(card)).toBe("Agora: 30 min a 4,8 km/h (≈ 2,4 km) · 3× por semana");
    expect(text.next(card)).toBe("Próxima semana: 30 min a 5,1 km/h (≈ 2,6 km) · 3× por semana");
  });

  it("em en a casa decimal usa ponto e 5,0 km/h sai com o zero", async () => {
    await instance.changeLanguage("en");
    const card = treadmillCard(view({ goal: 20, session: { minutes: 20, speedKmh: 5 } }), null);

    expect(useReviewText().now(card)).toBe("Now: 20 min at 5.0 km/h (≈ 1.7 km) · 3× per week");
  });

  it("na fase mínima a versão mínima traz a sessão no lugar do texto genérico", async () => {
    await instance.changeLanguage("pt-BR");
    const card = treadmillCard(
      view({ goal: 10, frequency: 2, minimalPhase: true, session: { minutes: 10, speedKmh: 4.5 } }),
      null,
    );

    expect(useReviewText().now(card)).toBe(
      "Agora: versão mínima de 10 min a 4,5 km/h (≈ 0,8 km) · 2× por semana",
    );
    await instance.changeLanguage("en");
    expect(useReviewText().now(card)).toBe(
      "Now: minimal version of 10 min at 4.5 km/h (≈ 0.8 km) · 2× per week",
    );
  });

  it("a sugestão de esteira na fase mínima começa com a sessão sem parênteses aninhados", async () => {
    const start = {
      questId: "treadmill" as const,
      goalDisplay: { kind: "session" as const },
      start: view({ goal: 10, frequency: 2, minimalPhase: true, session: { minutes: 10, speedKmh: 4.5 } }),
    };

    await instance.changeLanguage("pt-BR");
    expect(useReviewText().suggestionStart(start)).toBe(
      "Começa com: versão mínima de 10 min a 4,5 km/h (≈ 0,8 km) · 2× por semana",
    );
    await instance.changeLanguage("en");
    expect(useReviewText().suggestionStart(start)).toBe(
      "Starts with: minimal version of 10 min at 4.5 km/h (≈ 0.8 km) · 2× per week",
    );
  });

  it("na fase mínima, uma quest sem sessão continua com a versão mínima entre parênteses", async () => {
    await instance.changeLanguage("pt-BR");
    const card: ReviewCard = {
      ...treadmillCard(view({ goal: 10, frequency: 2, minimalPhase: true }), null),
      questId: "walk_run",
      goalDisplay: { kind: "amount", unit: "minutes", limit: false },
    };

    expect(useReviewText().now(card)).toBe(
      `Agora: versão mínima (${ptBR.quests.walk_run.minimal}) · 2× por semana`,
    );
  });

  it("sem sessão, uma quest de minutos continua com o texto de antes", async () => {
    await instance.changeLanguage("pt-BR");
    const card: ReviewCard = {
      ...treadmillCard(view({ goal: 15 }), null),
      questId: "walk_run",
      goalDisplay: { kind: "amount", unit: "minutes", limit: false },
    };

    expect(useReviewText().now(card)).toBe("Agora: 15 min · 3× por semana");
  });
});
