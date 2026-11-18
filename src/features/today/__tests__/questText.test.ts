import i18next from "i18next";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { BoardQuest } from "@/engine/types";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const i18n = vi.hoisted(() => ({ t: (key: string, _options?: object): string => key }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string, options?: object) => i18n.t(key, options) }),
}));

const { useQuestText } = await import("../useQuestText");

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

function boardQuest(overrides: Partial<BoardQuest> = {}): BoardQuest {
  return {
    questId: "push_ups",
    anchor: "wake_up",
    dayGoal: 10,
    weekGoal: 10,
    frequency: 7,
    minimalPhase: false,
    questWeek: 4,
    flexible: false,
    difficultMinimal: false,
    status: "todo",
    doneMinimal: false,
    skipReason: null,
    attributes: ["STR", "CON"],
    goalDisplay: { kind: "amount", unit: "count", limit: false },
    streak: 0,
    amount: null,
    editable: true,
    session: null,
    ...overrides,
  };
}

describe("useQuestText: frequência no card", () => {
  it("mostra a frequência quando a quest acontece menos de 7 vezes na semana", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestText();

    expect(text.frequency(boardQuest({ frequency: 2 }))).toBe("2× por semana");
    expect(text.frequency(boardQuest({ frequency: 6 }))).toBe("6× por semana");
    expect(text.frequency(boardQuest({ frequency: 1 }))).toBe("1× por semana");
  });

  it("não mostra a frequência na quest diária (7× por semana)", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestText().frequency(boardQuest({ frequency: 7 }))).toBeNull();
  });

  it("traduz a frequência em inglês", async () => {
    await instance.changeLanguage("en");

    expect(useQuestText().frequency(boardQuest({ frequency: 3 }))).toBe("3× a week");
  });
});

describe("useQuestText: linha de metadados do card", () => {
  it("põe a meta do dia, a frequência e o estado do dia, nessa ordem", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestText().meta(boardQuest({ frequency: 3, status: "done" }))).toEqual([
      "Meta: 10 repetições",
      "3× por semana",
      "Feita",
    ]);
  });

  it("deixa de fora a frequência da quest diária e o estado de quem está a fazer", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestText().meta(boardQuest())).toEqual(["Meta: 10 repetições"]);
  });

  it("mostra a versão mínima no lugar da meta nas semanas da versão mínima", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestText().meta(boardQuest({ minimalPhase: true, questWeek: 1 }))).toEqual([
      "Versão mínima: 1 flexão",
    ]);
  });

  it("mostra o motivo do pulo, ou só Pulada quando não há motivo", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestText();

    expect(text.meta(boardQuest({ status: "skipped", skipReason: "no_time" }))).toEqual([
      "Meta: 10 repetições",
      "Motivo: Sem tempo",
    ]);
    expect(text.meta(boardQuest({ status: "skipped" })).at(-1)).toBe("Pulada");
  });

  it("quest de sim ou não sem meta fica só com o estado do dia", async () => {
    await instance.changeLanguage("pt-BR");

    expect(
      useQuestText().meta(
        boardQuest({
          questId: "no_porn",
          dayGoal: null,
          weekGoal: null,
          goalDisplay: { kind: "check" },
          status: "done",
          doneMinimal: true,
        }),
      ),
    ).toEqual(["Feita na versão mínima"]);
  });
});

describe("useQuestText: dia difícil e versão mínima", () => {
  it("no dia difícil, a linha mostra a versão mínima e Metade do XP", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestText().meta(boardQuest({ dayGoal: 1, difficultMinimal: true }))).toEqual([
      "Versão mínima: 1 flexão",
      "Metade do XP",
    ]);
  });

  it("a quest feita no dia difícil não mostra Metade do XP", async () => {
    await instance.changeLanguage("pt-BR");

    expect(
      useQuestText().meta(
        boardQuest({ dayGoal: 1, difficultMinimal: true, status: "done", doneMinimal: true }),
      ),
    ).toEqual(["Versão mínima: 1 flexão", "Feita na versão mínima"]);
  });

  it("Metade do XP em inglês", async () => {
    await instance.changeLanguage("en");

    expect(useQuestText().meta(boardQuest({ dayGoal: 1, difficultMinimal: true }))).toEqual([
      "Minimal version: 1 push-up",
      "Half the XP",
    ]);
  });

  it("minimal devolve a versão mínima traduzida", async () => {
    await instance.changeLanguage("pt-BR");
    expect(useQuestText().minimal(boardQuest())).toBe("1 flexão");

    await instance.changeLanguage("en");
    expect(useQuestText().minimal(boardQuest())).toBe("1 push-up");
  });
});

describe("useQuestText: quantidade da água", () => {
  const LITERS = { kind: "amount", unit: "liters", limit: false } as const;
  const water = (overrides: Partial<BoardQuest> = {}): BoardQuest =>
    boardQuest({
      questId: "water",
      dayGoal: 2,
      weekGoal: 2,
      goalDisplay: LITERS,
      amount: { amount: 1.75, goal: 2, step: 0.25, progress: 0.875 },
      ...overrides,
    });

  it("a linha mono mostra o total contra a meta do dia", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestText().meta(water())).toEqual(["1,75 de 2 L"]);
    expect(useQuestText().meta(water({ status: "done" }))).toEqual(["1,75 de 2 L", "Feita"]);
  });

  it("nas semanas da versão mínima a linha mostra o total contra 0,25 L", async () => {
    await instance.changeLanguage("pt-BR");

    expect(
      useQuestText().meta(
        water({
          dayGoal: 0.25,
          minimalPhase: true,
          amount: { amount: 0, goal: 0.25, step: 0.25, progress: 0 },
        }),
      ),
    ).toEqual(["Versão mínima: 0 de 0,25 L"]);
  });

  it("o passo da água aparece em ml e as outras quests não têm passo", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestText().amountStep(water())).toBe("250 ml");
    expect(useQuestText().amountStep(boardQuest())).toBeNull();
  });

  it("em inglês", async () => {
    await instance.changeLanguage("en");

    expect(useQuestText().meta(water())).toEqual(["1.75 of 2 L"]);
    expect(useQuestText().amountStep(water())).toBe("250 ml");
  });
});

describe("useQuestText: sessão da esteira", () => {
  const treadmill = (overrides: Partial<BoardQuest>) =>
    boardQuest({ questId: "treadmill", goalDisplay: { kind: "session" }, frequency: 3, ...overrides });

  it("nas semanas 1 a 3 o card mostra a versão mínima com tempo, velocidade e distância", async () => {
    await instance.changeLanguage("pt-BR");
    const quest = treadmill({ minimalPhase: true, dayGoal: 10, session: { minutes: 10, speedKmh: 4.5 } });

    expect(useQuestText().goal(quest)).toBe("Versão mínima: 10 min a 4,5 km/h (≈ 0,8 km)");
  });

  it("depois da fase mínima o card mostra a meta da sessão", async () => {
    await instance.changeLanguage("pt-BR");
    const quest = treadmill({ dayGoal: 30, session: { minutes: 30, speedKmh: 5.4 } });

    expect(useQuestText().meta(quest)).toEqual(["Meta: 30 min a 5,4 km/h (≈ 2,7 km)", "3× por semana"]);
  });

  it("5,0 km/h sai com a casa decimal, nos dois idiomas", async () => {
    const quest = treadmill({ dayGoal: 20, session: { minutes: 20, speedKmh: 5 } });

    await instance.changeLanguage("pt-BR");
    expect(useQuestText().goal(quest)).toBe("Meta: 20 min a 5,0 km/h (≈ 1,7 km)");
    await instance.changeLanguage("en");
    expect(useQuestText().goal(quest)).toBe("Goal: 20 min at 5.0 km/h (≈ 1.7 km)");
  });

  it("dia difícil na fase de velocidade pede a sessão mínima na velocidade de partida", async () => {
    await instance.changeLanguage("en");
    const quest = treadmill({ difficultMinimal: true, dayGoal: 10, session: { minutes: 10, speedKmh: 4.5 } });

    expect(useQuestText().meta(quest)).toEqual([
      "Minimal version: 10 min at 4.5 km/h (≈ 0.8 km)",
      "Half the XP",
      "3× a week",
    ]);
  });
});
