import i18next from "i18next";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { BoardQuest, CalendarMonthDay, GoalDisplay, QuestWeekGoal } from "@/engine/types";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

const i18n = vi.hoisted(() => ({ t: (key: string, _options?: object): string => key }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string, options?: object) => i18n.t(key, options) }),
}));

const { useQuestDetailText } = await import("../useQuestDetailText");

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

const COUNT: GoalDisplay = { kind: "amount", unit: "count", limit: false };
const CHECK: GoalDisplay = { kind: "check" };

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
    goalDisplay: COUNT,
    streak: 0,
    amount: null,
    editable: true,
    session: null,
    ...overrides,
  };
}

function weekGoal(overrides: Partial<QuestWeekGoal> = {}): QuestWeekGoal {
  return {
    weekNumber: 4,
    goal: 15,
    frequency: 3,
    minimalPhase: false,
    session: null,
    done: 2,
    scheduled: 3,
    inProgress: false,
    ...overrides,
  };
}

describe("useQuestDetailText: rótulo do dia", () => {
  it("hoje, ontem, amanhã e a data curta nos outros dias", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestDetailText();

    expect(text.dayLabel("today", "2026-11-12")).toBe("Hoje");
    expect(text.dayLabel("yesterday", "2026-11-11")).toBe("Ontem");
    expect(text.dayLabel("tomorrow", "2026-11-13")).toBe("Amanhã");
    expect(text.dayLabel(null, "2026-11-09")).toMatch(/9/);
  });

  it("traduz em inglês", async () => {
    await instance.changeLanguage("en");

    expect(useQuestDetailText().dayLabel("tomorrow", "2026-11-13")).toBe("Tomorrow");
  });
});

describe("useQuestDetailText: valor do primeiro tile", () => {
  it("mostra a versão mínima na fase mínima e no dia difícil", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestDetailText();

    expect(text.dayValue(boardQuest({ minimalPhase: true, dayGoal: 1 }))).toBe("1 flexão");
    expect(text.dayValue(boardQuest({ difficultMinimal: true, dayGoal: 1 }))).toBe("1 flexão");
  });

  it("mostra a meta formatada nos outros dias", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestDetailText().dayValue(boardQuest({ dayGoal: 15 }))).toBe("15 repetições");
  });

  it('quest de marcar mostra "Sim ou não"', async () => {
    await instance.changeLanguage("pt-BR");
    const quest = boardQuest({ questId: "plan_day", dayGoal: null, goalDisplay: CHECK });

    expect(useQuestDetailText().dayValue(quest)).toBe("Sim ou não");
    await instance.changeLanguage("en");
    expect(useQuestDetailText().dayValue(quest)).toBe("Yes or no");
  });
});

describe("useQuestDetailText: XP", () => {
  it('"Vale" antes de concluir e "Ganho" depois', async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestDetailText();

    expect(text.xpLabel(boardQuest({ status: "todo" }))).toBe("Vale");
    expect(text.xpLabel(boardQuest({ status: "skipped" }))).toBe("Vale");
    expect(text.xpLabel(boardQuest({ status: "done" }))).toBe("Ganho");
    expect(text.xpValue(35)).toBe("+35 XP");
  });

  it("traduz em inglês", async () => {
    await instance.changeLanguage("en");

    expect(useQuestDetailText().xpLabel(boardQuest({ status: "done" }))).toBe("Earned");
  });
});

describe("useQuestDetailText: semana e últimos dias", () => {
  it("semana N com feitas/agendadas", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestDetailText();
    const week = { weekNumber: 3, done: 2, scheduled: 4 };

    expect(text.weekLabel(week)).toBe("Semana 3");
    expect(text.weekValue(week)).toBe("2/4");
    expect(text.weekA11y(week)).toBe("Semana 3: 2 de 4 feitas");
  });

  it("iniciais dos dias da semana em pt-BR e en, a partir de domingo", async () => {
    const sundayToSaturday = [
      "2026-11-08",
      "2026-11-09",
      "2026-11-10",
      "2026-11-11",
      "2026-11-12",
      "2026-11-13",
      "2026-11-14",
    ];
    await instance.changeLanguage("pt-BR");
    expect(useQuestDetailText().weekdays(sundayToSaturday)).toEqual(["D", "S", "T", "Q", "Q", "S", "S"]);
    await instance.changeLanguage("en");
    expect(useQuestDetailText().weekdays(sundayToSaturday)).toEqual(["S", "M", "T", "W", "T", "F", "S"]);
  });

  it("resumo dos últimos 7 dias para o leitor de tela", async () => {
    await instance.changeLanguage("pt-BR");

    expect(useQuestDetailText().recentA11y(3, 1)).toBe("Últimos 7 dias: feitas 3, não feitas 1");
  });
});

describe("useQuestDetailText: mês do histórico", () => {
  it("resume a linha do mês pelos dias dela", async () => {
    await instance.changeLanguage("pt-BR");
    const row: (CalendarMonthDay | null)[] = [
      null,
      null,
      { date: "2026-12-01", dayOfMonth: 1, status: "done" },
      { date: "2026-12-02", dayOfMonth: 2, status: "missed" },
      { date: "2026-12-03", dayOfMonth: 3, status: "off" },
      { date: "2026-12-04", dayOfMonth: 4, status: "done" },
      { date: "2026-12-05", dayOfMonth: 5, status: "today" },
    ];

    const label = useQuestDetailText().monthRowA11y(row);

    expect(label).toMatch(/^Semana de 1 .* a 5 .*: feitas 2, não feitas 1$/);
  });
});

describe("useQuestDetailText: meta por semana", () => {
  it("na fase mínima mostra a versão mínima por extenso", async () => {
    await instance.changeLanguage("pt-BR");
    const week = weekGoal({ weekNumber: 2, minimalPhase: true, inProgress: true });

    expect(useQuestDetailText().weekGoalLabel(week)).toBe("Semana 2 · em andamento");
    expect(useQuestDetailText().weekGoalValue("push_ups", COUNT, week)).toBe("1 flexão · 3× · 2/3");
  });

  it("fora da fase mínima mostra meta, frequência e feitas/agendadas", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestDetailText();

    expect(text.weekGoalLabel(weekGoal())).toBe("Semana 4");
    expect(text.weekGoalValue("push_ups", COUNT, weekGoal())).toBe("15 repetições · 3× · 2/3");
    expect(text.weekGoalA11y("push_ups", COUNT, weekGoal())).toBe(
      "Semana 4: 15 repetições, 3×, 2 de 3 feitas",
    );
  });

  it("quest de marcar fica só com frequência e feitas/agendadas", async () => {
    await instance.changeLanguage("en");
    const week = weekGoal({ goal: null, frequency: 7, done: 5, scheduled: 7 });

    expect(useQuestDetailText().weekGoalValue("plan_day", CHECK, week)).toBe("7× · 5/7");
    expect(useQuestDetailText().weekGoalLabel(week)).toBe("Week 4");
  });

  it("o leitor de tela ouve meta e frequência separadas por vírgula, sem o ponto do visual", async () => {
    await instance.changeLanguage("en");
    const text = useQuestDetailText();

    expect(text.weekGoalA11y("push_ups", COUNT, weekGoal({ weekNumber: 2, minimalPhase: true }))).toBe(
      "Week 2: 1 push-up, 3×, 2 of 3 done",
    );
    expect(text.weekGoalA11y("push_ups", COUNT, weekGoal())).toBe("Week 4: 15 reps, 3×, 2 of 3 done");
    expect(
      text.weekGoalA11y("plan_day", CHECK, weekGoal({ goal: null, frequency: 7, done: 5, scheduled: 7 })),
    ).toBe("Week 4: 7×, 5 of 7 done");
  });

  it("a semana atual é anunciada como em andamento", async () => {
    const week = weekGoal({ weekNumber: 4, inProgress: true, done: 1, scheduled: 3 });

    await instance.changeLanguage("pt-BR");
    expect(useQuestDetailText().weekGoalA11y("push_ups", COUNT, week)).toBe(
      "Semana 4, em andamento: 15 repetições, 3×, 1 de 3 feitas",
    );

    await instance.changeLanguage("en");
    expect(useQuestDetailText().weekGoalA11y("push_ups", COUNT, week)).toBe(
      "Week 4, in progress: 15 reps, 3×, 1 of 3 done",
    );
  });
});

describe("useQuestDetailText: sessão da esteira", () => {
  const SESSION: GoalDisplay = { kind: "session" };

  it("o primeiro tile mostra tempo, velocidade e distância, também na versão mínima", async () => {
    await instance.changeLanguage("pt-BR");
    const text = useQuestDetailText();

    expect(
      text.dayValue(
        boardQuest({
          questId: "treadmill",
          goalDisplay: SESSION,
          minimalPhase: true,
          dayGoal: 10,
          session: { minutes: 10, speedKmh: 4.5 },
        }),
      ),
    ).toBe("10 min a 4,5 km/h (≈ 0,8 km)");
    expect(
      text.dayValue(
        boardQuest({
          questId: "treadmill",
          goalDisplay: SESSION,
          dayGoal: 30,
          session: { minutes: 30, speedKmh: 5.4 },
        }),
      ),
    ).toBe("30 min a 5,4 km/h (≈ 2,7 km)");
  });

  it("o histórico mostra a sessão de cada semana", async () => {
    await instance.changeLanguage("en");
    const week = weekGoal({ goal: 30, session: { minutes: 30, speedKmh: 4.8 } });

    expect(useQuestDetailText().weekGoalValue("treadmill", SESSION, week)).toBe(
      "30 min at 4.8 km/h (≈ 2.4 km) · 3× · 2/3",
    );
  });
});
