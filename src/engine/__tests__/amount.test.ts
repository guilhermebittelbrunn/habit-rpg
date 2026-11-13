import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { AMOUNT_STEP_BY_QUEST, MINIMAL_COMPLETION_XP_DIVISOR, QUEST_XP } from "@/engine/constants";
import {
  type AmountChange,
  type AmountChangeInput,
  amountStepOf,
  planAmountChange,
} from "@/engine/progression";
import type { CompletionRecord, LocalDate, WeekItem } from "@/engine/types";
import { planCompletion } from "@/engine/xp";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;
/** First day of the program's week 4: water is past its minimal-version weeks. */
const WEEK_4_DAY = 22;

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

function waterWeek(weekNumber: number, item: Partial<WeekItem> = {}) {
  return {
    weeks: [weekPlanBuilder(weekNumber, [weekItemBuilder("water", { goal: 2, ...item })])],
    quests: [programQuestBuilder("water")],
  };
}

function change(overrides: Partial<AmountChangeInput> = {}): AmountChangeInput {
  return {
    program: PROGRAM,
    ...waterWeek(4),
    questId: "water",
    date: day(WEEK_4_DAY),
    today: day(WEEK_4_DAY),
    energy: null,
    current: 0,
    completions: [],
    direction: "add",
    ...overrides,
  };
}

const doneToday = (date = day(WEEK_4_DAY), minimal = false): CompletionRecord[] => [
  { questId: "water", date, minimal },
];

/** Taps "+" until the quest completes, as the screen does: the amount carries from one tap to the next. */
function tapUntilDone(input: AmountChangeInput, maxTaps = 20): { taps: number; changes: AmountChange[] } {
  const changes: AmountChange[] = [];
  let current = input.current;
  for (let tap = 1; tap <= maxTaps; tap += 1) {
    const result = planAmountChange({ ...input, current, direction: "add" });
    changes.push(result);
    if (result.kind === "complete") return { taps: tap, changes };
    if (result.kind !== "set") throw new Error(`unexpected ${result.kind}`);
    current = result.amount;
  }
  throw new Error("never completed");
}

describe("incremento por toque (R1)", () => {
  it("a água soma 0,25 L por toque e as outras quests não aceitam quantidade", () => {
    expect(AMOUNT_STEP_BY_QUEST).toEqual({ water: 0.25 });
    expect(amountStepOf("water")).toBe(0.25);
    expect(amountStepOf("push_ups")).toBeNull();
    expect(amountStepOf("reading")).toBeNull();
    expect(planAmountChange(change())).toEqual({ kind: "set", amount: 0.25 });
    expect(planAmountChange(change({ current: 1 }))).toEqual({ kind: "set", amount: 1.25 });
  });
});

describe("conclusão ao bater a meta do dia (R2)", () => {
  it("oito toques de 0,25 L concluem a meta de 2 L", () => {
    const { taps, changes } = tapUntilDone(change());

    expect(taps).toBe(8);
    expect(changes.at(-1)).toEqual({ kind: "complete", amount: 2 });
  });

  it("uma meta de 2,1 L pede nove toques", () => {
    const { taps, changes } = tapUntilDone(change(waterWeek(4, { goal: 2.1 })));

    expect(taps).toBe(9);
    expect(changes.at(-1)).toEqual({ kind: "complete", amount: 2.25 });
  });
});

describe("o parcial não vale XP (R3)", () => {
  it("só o toque que bate a meta grava conclusão; o XP da quest sai uma vez", () => {
    const { changes } = tapUntilDone(change());

    expect(changes.filter((result) => result.kind === "complete")).toHaveLength(1);
    expect(changes.slice(0, -1).every((result) => result.kind === "set")).toBe(true);
    const plan = planCompletion({ ...change(), priorCompletions: 30, paidMilestones: [] });
    expect(plan.questXp.map(({ kind, amount }) => ({ kind, amount }))).toEqual([
      { kind: "quest", amount: QUEST_XP },
    ]);
  });
});

describe("versão mínima nas semanas 1 a 3 (R4)", () => {
  it("na semana 1 um toque conclui a água", () => {
    expect(planAmountChange(change({ ...waterWeek(1), date: START, today: START }))).toEqual({
      kind: "complete",
      amount: 0.25,
    });
  });

  it("na semana 3 ainda basta um toque e na semana 4 não", () => {
    expect(planAmountChange(change({ ...waterWeek(3), date: day(15), today: day(15) })).kind).toBe(
      "complete",
    );
    expect(planAmountChange(change()).kind).toBe("set");
  });
});

describe("dia difícil (R5)", () => {
  it("em dia difícil na semana 4 um toque conclui como mínima", () => {
    expect(planAmountChange(change({ energy: "low" }))).toEqual({ kind: "complete", amount: 0.25 });
    const plan = planCompletion({ ...change({ energy: "low" }), priorCompletions: 30, paidMilestones: [] });
    expect(plan.minimal).toBe(true);
    expect(plan.questXp.map(({ amount }) => amount)).toEqual([
      Math.floor(QUEST_XP / MINIMAL_COMPLETION_XP_DIVISOR),
    ]);
  });
});

describe("tirar o último incremento (R6)", () => {
  it("tirar um toque de 2 L na meta de 2 L desfaz a conclusão", () => {
    expect(planAmountChange(change({ current: 2, completions: doneToday(), direction: "remove" }))).toEqual({
      kind: "undo",
      amount: 1.75,
    });
  });

  it("tirar com total 0 e quest feita desfaz a conclusão", () => {
    expect(planAmountChange(change({ current: 0, completions: doneToday(), direction: "remove" }))).toEqual({
      kind: "undo",
      amount: 0,
    });
  });

  it("tirar antes da meta só baixa o total, sem passar de zero", () => {
    expect(planAmountChange(change({ current: 1, direction: "remove" }))).toEqual({
      kind: "set",
      amount: 0.75,
    });
    expect(planAmountChange(change({ current: 0.1, direction: "remove" }))).toEqual({
      kind: "set",
      amount: 0,
    });
    expect(planAmountChange(change({ current: 0, direction: "remove" }))).toEqual({ kind: "unchanged" });
  });

  it("a conclusão de outro dia não conta para tirar no dia pedido", () => {
    expect(
      planAmountChange(
        change({ current: 2, completions: doneToday(day(WEEK_4_DAY - 1)), direction: "remove" }),
      ),
    ).toEqual({ kind: "set", amount: 1.75 });
  });
});

describe("só hoje e ontem aceitam mudança (R7)", () => {
  it("antes do Dia 1 e anteontem a mudança é recusada com INVALID_PROGRESS_INPUT", () => {
    const refused = { code: "INVALID_PROGRESS_INPUT", details: { field: "date" } };

    expect(() => planAmountChange(change({ date: day(WEEK_4_DAY - 2) }))).toThrowError(
      expect.objectContaining(refused),
    );
    expect(() =>
      planAmountChange(change({ ...waterWeek(1), date: START, today: addDays(START, -1) })),
    ).toThrowError(expect.objectContaining(refused));
  });

  it("ontem aceita somar", () => {
    expect(planAmountChange(change({ today: day(WEEK_4_DAY + 1) }))).toEqual({ kind: "set", amount: 0.25 });
  });
});

describe("quest feita não soma (R8)", () => {
  it("somar numa água já feita devolve unchanged", () => {
    expect(planAmountChange(change({ current: 2, completions: doneToday() }))).toEqual({ kind: "unchanged" });
    expect(planAmountChange(change({ current: 0, completions: doneToday() }))).toEqual({ kind: "unchanged" });
  });
});

describe("quest fora do dia ou sem incremento (R9)", () => {
  const refused = (field: string) =>
    expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field } });

  it("somar em quest fora do dia ou sem incremento lança INVALID_PROGRESS_INPUT", () => {
    expect(() =>
      planAmountChange(change({ ...waterWeek(4, { days: [1], frequency: 1 }), date: day(WEEK_4_DAY) })),
    ).toThrowError(refused("quest"));
    expect(() =>
      planAmountChange(
        change({
          weeks: [weekPlanBuilder(4, [weekItemBuilder("push_ups", { goal: 10 })])],
          quests: [programQuestBuilder("push_ups")],
          questId: "push_ups",
        }),
      ),
    ).toThrowError(refused("quest"));
  });

  it("total negativo ou que não é número é recusado", () => {
    expect(() => planAmountChange(change({ current: -0.25 }))).toThrowError(refused("amount"));
    expect(() => planAmountChange(change({ current: Number.NaN }))).toThrowError(refused("amount"));
  });
});

describe("meta que cai com quantidade já registrada", () => {
  it("o total acima da nova meta não conclui sozinho; o próximo toque conclui", () => {
    expect(planAmountChange(change({ energy: "low", current: 0.5 }))).toEqual({
      kind: "complete",
      amount: 0.75,
    });
  });

  it("com a quest feita e o total acima da meta, tirar um toque mantém a conclusão", () => {
    expect(
      planAmountChange(
        change({
          energy: "low",
          current: 0.5,
          completions: doneToday(day(WEEK_4_DAY), true),
          direction: "remove",
        }),
      ),
    ).toEqual({ kind: "set", amount: 0.25 });
  });
});

describe("limites da meta e do calendário", () => {
  it("sete toques na meta de 2 L deixam 1,75 L sem conclusão", () => {
    let current = 0;
    for (let tap = 1; tap <= 7; tap += 1) {
      const result = planAmountChange(change({ current }));
      expect(result.kind).toBe("set");
      if (result.kind === "set") current = result.amount;
    }

    expect(current).toBe(1.75);
  });

  it("a meta final de 2,5 L pede dez toques", () => {
    const { taps, changes } = tapUntilDone(change(waterWeek(4, { goal: 2.5 })));

    expect(taps).toBe(10);
    expect(changes.at(-1)).toEqual({ kind: "complete", amount: 2.5 });
  });

  it("o Dia 21 ainda conclui com um toque e o Dia 22 pede a meta da semana", () => {
    const weeks = [
      weekPlanBuilder(3, [weekItemBuilder("water", { goal: 2 })]),
      weekPlanBuilder(4, [weekItemBuilder("water", { goal: 2 })]),
    ];

    expect(planAmountChange(change({ weeks, date: day(21), today: day(21) }))).toEqual({
      kind: "complete",
      amount: 0.25,
    });
    expect(planAmountChange(change({ weeks, date: day(22), today: day(22) }))).toEqual({
      kind: "set",
      amount: 0.25,
    });
  });

  it("na semana 1, tirar o único toque da água feita desfaz a conclusão e zera o total", () => {
    expect(
      planAmountChange(
        change({
          ...waterWeek(1),
          date: START,
          today: START,
          current: 0.25,
          completions: doneToday(START),
          direction: "remove",
        }),
      ),
    ).toEqual({ kind: "undo", amount: 0 });
  });

  it("um dia que ainda não chegou é recusado com INVALID_PROGRESS_INPUT", () => {
    expect(() => planAmountChange(change({ date: day(WEEK_4_DAY + 1) }))).toThrowError(
      expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field: "date" } }),
    );
  });

  it("o Dia 66 aceita somar e o dia seguinte ao fim do programa é recusado", () => {
    const lastWeek = waterWeek(10);

    expect(planAmountChange(change({ ...lastWeek, date: day(66), today: day(66) }))).toEqual({
      kind: "set",
      amount: 0.25,
    });
    expect(() => planAmountChange(change({ ...lastWeek, date: day(67), today: day(67) }))).toThrowError(
      expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field: "date" } }),
    );
  });
});
