import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import {
  buildDayBoard,
  canCheckIn,
  checkinPromptDue,
  type DayBoardInput,
  dayAccess,
  goalDisplay,
  groupByAnchor,
  isEditableDay,
  questsForDay,
  requireEditableDay,
  rescueStartsOn,
} from "@/engine/progression";
import type {
  AnchorGroup,
  CompletionRecord,
  DayBoard,
  LocalDate,
  ProgramQuest,
  QuestId,
  SkipRecord,
  WeekItem,
} from "@/engine/types";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

function doneOn(questId: QuestId, days: readonly number[], minimal = false): CompletionRecord[] {
  return days.map((dayNumber) => ({ questId, date: day(dayNumber), minimal }));
}

function questIds(groups: readonly AnchorGroup[]): QuestId[] {
  return groups.flatMap((group) => group.quests.map((quest) => quest.questId));
}

const WATER = weekItemBuilder("water");
const PUSH_UPS = weekItemBuilder("push_ups", { goal: 10 });

function boardInput(overrides: Partial<DayBoardInput> = {}): DayBoardInput {
  return {
    program: PROGRAM,
    weeks: [weekPlanBuilder(1, [WATER, PUSH_UPS])],
    quests: [programQuestBuilder("water"), programQuestBuilder("push_ups")],
    date: START,
    today: START,
    energy: null,
    completions: [],
    skips: [],
    ...overrides,
  };
}

function board(overrides: Partial<DayBoardInput> = {}): DayBoard {
  return buildDayBoard(boardInput(overrides));
}

describe("acesso ao dia (R152)", () => {
  const access = (today: number, date: LocalDate) => dayAccess(PROGRAM, day(today), date);

  it("hoje e ontem aceitam edição", () => {
    expect(access(5, day(5))).toBe("today");
    expect(access(5, day(4))).toBe("yesterday");
    expect(isEditableDay("today")).toBe(true);
    expect(isEditableDay("yesterday")).toBe(true);
  });

  it("anteontem é só leitura", () => {
    expect(access(5, day(3))).toBe("past");
    expect(access(5, day(1))).toBe("past");
    expect(isEditableDay("past")).toBe(false);
  });

  it("amanhã é plano previsto", () => {
    expect(access(5, day(6))).toBe("future");
    expect(access(5, day(66))).toBe("future");
    expect(isEditableDay("future")).toBe(false);
  });

  it("ontem antes do Dia 1 fica fora do programa", () => {
    expect(access(1, addDays(START, -1))).toBe("outside");
    expect(isEditableDay("outside")).toBe(false);
  });

  it("no Dia 67 o Dia 66 ainda é ontem", () => {
    expect(access(67, day(66))).toBe("yesterday");
    expect(access(67, day(67))).toBe("outside");
  });

  it("pular ou mudar anteontem lança INVALID_PROGRESS_INPUT", () => {
    expect(() => requireEditableDay(PROGRAM, day(5), day(3))).toThrowError(
      expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field: "date" } }),
    );
    expect(() => requireEditableDay(PROGRAM, day(5), day(4))).not.toThrow();
  });

  it("o quadro traz o número do dia e nenhum número fora do programa", () => {
    expect(board({ date: day(3), today: day(5) })).toMatchObject({ dayNumber: 3, access: "past" });
    expect(board({ date: day(67), today: day(67) })).toMatchObject({ dayNumber: null, access: "outside" });
  });
});

describe("check-in de energia e dia difícil (R153)", () => {
  it("o check-in só é aceito em hoje", () => {
    expect(canCheckIn("today")).toBe(true);
    expect(canCheckIn("yesterday")).toBe(false);
    expect(canCheckIn("future")).toBe(false);
    expect(canCheckIn("outside")).toBe(false);
  });

  it("energia baixa marca o quadro como dia difícil", () => {
    expect(board({ energy: "low" }).difficult).toBe(true);
    expect(board({ energy: "normal" }).difficult).toBe(false);
    expect(board({ energy: null }).difficult).toBe(false);
  });
});

describe("versão mínima do dia difícil (R154)", () => {
  const week5 = (item: WeekItem, quest: ProgramQuest, energy: "low" | null) =>
    questsForDay({
      program: PROGRAM,
      weeks: [weekPlanBuilder(5, [item])],
      quests: [quest],
      date: day(29),
      energy,
    });

  it("no dia difícil, quest com versão mínima fora das semanas 1 a 3 é mínima do dia difícil", () => {
    expect(week5(PUSH_UPS, programQuestBuilder("push_ups"), "low")).toEqual([
      expect.objectContaining({ dayGoal: 1, minimalPhase: false, difficultMinimal: true }),
    ]);
  });

  it("nas semanas 1 a 3 a versão mínima já é a meta e não é mínima do dia difícil", () => {
    const [pushUps] = questsForDay({
      program: PROGRAM,
      weeks: [weekPlanBuilder(1, [PUSH_UPS])],
      quests: [programQuestBuilder("push_ups")],
      date: day(8),
      energy: "low",
    });

    expect(pushUps).toMatchObject({ dayGoal: 1, minimalPhase: true, difficultMinimal: false });
  });

  it("quest sem versão mínima pede a meta cheia no dia difícil e não é mínima", () => {
    const wake = weekItemBuilder("wake_on_time", { goal: 540 });

    expect(week5(wake, programQuestBuilder("wake_on_time"), "low")).toEqual([
      expect.objectContaining({ dayGoal: 540, difficultMinimal: false }),
    ]);
  });

  it("sem check-in nenhuma quest é mínima do dia difícil", () => {
    expect(week5(PUSH_UPS, programQuestBuilder("push_ups"), null)).toEqual([
      expect.objectContaining({ dayGoal: 10, difficultMinimal: false }),
    ]);
  });
});

describe("estado da quest no dia (R155)", () => {
  it("conclusão vence pulo", () => {
    const result = board({
      completions: doneOn("water", [1]),
      skips: [{ questId: "water", date: START, reason: "no_time" }],
    });

    expect(questIds(result.done)).toEqual(["water"]);
    expect(questIds(result.skipped)).toEqual([]);
    expect(result.done[0]?.quests[0]?.skipReason).toBeNull();
  });

  it("quest sem registro fica em A fazer", () => {
    const result = board({ skips: [{ questId: "push_ups", date: START, reason: null }] });

    expect(questIds(result.todo)).toEqual(["water"]);
    expect(result.skipped[0]?.quests[0]).toMatchObject({
      questId: "push_ups",
      status: "skipped",
      skipReason: null,
    });
  });

  it("o motivo do pulo aparece na quest pulada", () => {
    const result = board({ skips: [{ questId: "water", date: START, reason: "unwell" }] });

    expect(result.skipped[0]?.quests[0]).toMatchObject({ questId: "water", skipReason: "unwell" });
  });

  it("pulo e conclusão de outro dia não mudam o estado deste dia", () => {
    const result = board({
      completions: doneOn("water", [2]),
      skips: [{ questId: "push_ups", date: day(2), reason: null }],
    });

    expect(questIds(result.todo)).toEqual(["water", "push_ups"]);
  });

  it("a mínima do dia difícil aparece como feita na mínima", () => {
    const result = board({
      weeks: [weekPlanBuilder(5, [PUSH_UPS])],
      quests: [programQuestBuilder("push_ups")],
      date: day(29),
      today: day(29),
      energy: "low",
      completions: doneOn("push_ups", [29], true),
    });

    expect(result.done[0]?.quests[0]).toMatchObject({ status: "done", doneMinimal: true });
  });
});

describe("encadeamento por âncora (R156)", () => {
  const chained = board({
    weeks: [weekPlanBuilder(1, [weekItemBuilder("reading"), weekItemBuilder("wake_on_time"), WATER])],
    quests: [
      programQuestBuilder("reading", { anchor: "breakfast" }),
      programQuestBuilder("wake_on_time", { anchor: "wake_up" }),
      programQuestBuilder("water", { anchor: "wake_up" }),
    ],
  });

  it("água e acordar ficam no grupo Depois de acordar, antes do grupo do café", () => {
    expect(chained.todo.map((group) => group.anchor)).toEqual(["wake_up", "breakfast"]);
    expect(chained.todo[0]?.quests.map((quest) => quest.questId)).toEqual(["wake_on_time", "water"]);
  });

  it("a ordem dentro do grupo é a do plano", () => {
    const groups = groupByAnchor([
      { anchor: "dinner" as const, id: 1 },
      { anchor: "wake_up" as const, id: 2 },
      { anchor: "dinner" as const, id: 3 },
    ]);

    expect(groups).toEqual([
      { anchor: "wake_up", quests: [{ anchor: "wake_up", id: 2 }] },
      {
        anchor: "dinner",
        quests: [
          { anchor: "dinner", id: 1 },
          { anchor: "dinner", id: 3 },
        ],
      },
    ]);
  });

  it("aba sem quest não tem grupo", () => {
    expect(chained.done).toEqual([]);
    expect(chained.skipped).toEqual([]);
  });
});

describe("card da quest", () => {
  it("traz os dois atributos do catálogo e a forma de exibir a meta", () => {
    expect(board().todo[0]?.quests[0]).toMatchObject({
      questId: "water",
      attributes: ["CON", "STR"],
      goalDisplay: { kind: "amount", unit: "liters", limit: false },
    });
  });

  it("o streak da quest perdoa uma falta isolada depois de 3 cumprimentos (KB-6)", () => {
    const result = board({
      date: day(5),
      today: day(5),
      completions: [...doneOn("water", [1, 2, 3, 5])],
    });

    expect(result.done[0]?.quests.find((quest) => quest.questId === "water")?.streak).toBe(4);
  });

  it("o dia traz a frequência da semana em vigor da quest", () => {
    const pushUps = weekItemBuilder("push_ups", { goal: 10, frequency: 3, days: [0, 2, 4] });
    const input = boardInput({ weeks: [weekPlanBuilder(1, [WATER, pushUps])], date: day(3), today: day(3) });

    expect(questsForDay(input)).toEqual([
      expect.objectContaining({ questId: "water", frequency: 7 }),
      expect.objectContaining({ questId: "push_ups", frequency: 3 }),
    ]);
    expect(
      buildDayBoard(input)
        .todo.flatMap((group) => group.quests)
        .find((quest) => quest.questId === "push_ups"),
    ).toMatchObject({ frequency: 3 });
  });

  it("o streak mostrado num dia antigo é o de hoje", () => {
    const result = board({ date: day(1), today: day(3), completions: doneOn("water", [1, 2, 3]) });

    expect(result.done[0]?.quests[0]?.streak).toBe(3);
  });
});

describe("pulo no motor (R161, provisória)", () => {
  it("dia com uma quest pulada não é dia completo", () => {
    const result = board({
      completions: doneOn("water", [1]),
      skips: [{ questId: "push_ups", date: START, reason: "no_time" }],
    });

    expect(result.fullDay).toBe(false);
    expect(board({ completions: [...doneOn("water", [1]), ...doneOn("push_ups", [1])] }).fullDay).toBe(true);
  });

  it("pular não muda o streak nem o dia completo em relação a não fazer", () => {
    const completions = [...doneOn("water", [1, 2]), ...doneOn("push_ups", [1])];
    const skips: SkipRecord[] = [{ questId: "push_ups", date: day(2), reason: "away" }];
    const skipped = board({ date: day(2), today: day(3), completions, skips });
    const notDone = board({ date: day(2), today: day(3), completions });

    expect(skipped.skipped[0]?.quests[0]?.streak).toBe(notDone.todo[0]?.quests[0]?.streak);
    expect(skipped.fullDay).toBe(notDone.fullDay);
  });

  it("dia sem quests não é dia completo", () => {
    expect(board({ date: day(67), today: day(67) })).toMatchObject({ fullDay: false, todo: [] });
  });
});

describe("resgate no quadro (R209)", () => {
  const waterOnly = (overrides: Partial<DayBoardInput> = {}) =>
    board({
      weeks: [weekPlanBuilder(1, [WATER])],
      quests: [programQuestBuilder("water")],
      ...overrides,
    });

  it("entra no dia seguinte às 2 faltas seguidas depois de uma feita", () => {
    expect(waterOnly({ date: day(4), today: day(4), completions: doneOn("water", [1]) }).rescue).toEqual([
      "water",
    ]);
  });

  it("quest pausada não entra no resgate", () => {
    const paused = programQuestBuilder("water", { status: "paused", statusSince: day(3) });

    expect(
      waterOnly({ quests: [paused], date: day(4), today: day(4), completions: doneOn("water", [1]) }).rescue,
    ).toEqual([]);
  });

  it("não volta na terceira falta seguida", () => {
    expect(waterOnly({ date: day(5), today: day(5), completions: doneOn("water", [1]) }).rescue).toEqual([]);
  });

  it("sai ao concluir a quest hoje", () => {
    expect(waterOnly({ date: day(4), today: day(4), completions: doneOn("water", [1, 4]) }).rescue).toEqual(
      [],
    );
  });

  it("sai ao pular a quest hoje", () => {
    const skips: SkipRecord[] = [{ questId: "water", date: day(4), reason: null }];

    expect(
      waterOnly({ date: day(4), today: day(4), completions: doneOn("water", [1]), skips }).rescue,
    ).toEqual([]);
  });

  it("fica vazio em ontem e amanhã", () => {
    const completions = doneOn("water", [1]);

    expect(waterOnly({ date: day(4), today: day(5), completions }).rescue).toEqual([]);
    expect(waterOnly({ date: day(4), today: day(3), completions }).rescue).toEqual([]);
  });

  it("fica vazio com menos de 2 ocorrências antes de hoje", () => {
    expect(waterOnly({ date: day(2), today: day(2) }).rescue).toEqual([]);
  });

  it("ocorrência pulada conta como falta (R161)", () => {
    const pushUps = weekItemBuilder("push_ups", { goal: 10, frequency: 3, days: [0, 2, 4] });
    const result = board({
      weeks: [weekPlanBuilder(1, [pushUps])],
      quests: [programQuestBuilder("push_ups")],
      date: day(8),
      today: day(8),
      completions: doneOn("push_ups", [1]),
      skips: [{ questId: "push_ups", date: day(3), reason: "no_time" }],
    });

    expect(result.rescue).toEqual(["push_ups"]);
  });

  it("bate com a regra do lembrete de resgate para o mesmo dia", () => {
    const input = boardInput({
      date: day(4),
      today: day(4),
      completions: [...doneOn("water", [1]), ...doneOn("push_ups", [3])],
    });
    const result = buildDayBoard(input);

    for (const quest of result.todo.flatMap((group) => group.quests)) {
      const programQuest = input.quests.find((candidate) => candidate.questId === quest.questId);
      if (!programQuest) throw new Error(`missing ${quest.questId}`);
      expect(result.rescue.includes(quest.questId)).toBe(
        rescueStartsOn(input, input.completions, programQuest, input.date),
      );
    }
    expect(result.rescue).toEqual(["water"]);
  });
});

describe("convite ao check-in (R210)", () => {
  const TODAY = day(5);
  const due = (overrides: Partial<Parameters<typeof checkinPromptDue>[0]> = {}) =>
    checkinPromptDue({
      access: "today",
      energy: null,
      promptedOn: null,
      today: TODAY,
      todoCount: 3,
      ...overrides,
    });

  it("abre sozinho em hoje, sem energia, sem convite e com quest a fazer", () => {
    expect(due()).toBe(true);
  });

  it("não abre com a energia já registrada", () => {
    expect(due({ energy: "normal" })).toBe(false);
  });

  it("não abre de novo no dia em que já foi oferecido", () => {
    expect(due({ promptedOn: TODAY })).toBe(false);
  });

  it("não abre em ontem nem em outro dia", () => {
    expect(due({ access: "yesterday" })).toBe(false);
    expect(due({ access: "future" })).toBe(false);
    expect(due({ access: "past" })).toBe(false);
    expect(due({ access: "outside" })).toBe(false);
  });

  it("não abre sem quest a fazer", () => {
    expect(due({ todoCount: 0 })).toBe(false);
  });

  it("abre quando o último convite foi ontem", () => {
    expect(due({ promptedOn: day(4) })).toBe(true);
  });
});

describe("exibição da meta (R163)", () => {
  const displayOf = (questId: QuestId) => goalDisplay(programQuestBuilder(questId).goal);

  it("limite de redes é exibido como limite", () => {
    expect(displayOf("social_media")).toEqual({ kind: "amount", unit: "minutes", limit: true });
  });

  it("Diário em linhas não é limite", () => {
    expect(displayOf("journal")).toEqual({ kind: "amount", unit: "lines", limit: false });
  });

  it("acordar é horário", () => {
    expect(displayOf("wake_on_time")).toEqual({ kind: "clock" });
    expect(displayOf("in_bed_on_time")).toEqual({ kind: "clock" });
  });

  it("passos são passos", () => {
    expect(displayOf("steps")).toEqual({ kind: "steps" });
  });

  it("sem álcool não tem meta", () => {
    expect(displayOf("no_alcohol")).toEqual({ kind: "check" });
  });
});

describe("determinismo do quadro", () => {
  it("o mesmo input gera o mesmo quadro", () => {
    const input = boardInput({
      energy: "low",
      completions: doneOn("water", [1]),
      skips: [{ questId: "push_ups", date: START, reason: "other" }],
    });

    expect(buildDayBoard(input)).toEqual(buildDayBoard(input));
  });

  it("data inválida lança INVALID_PROGRESS_INPUT", () => {
    expect(() => board({ date: "2026-13-01" })).toThrowError(
      expect.objectContaining({ code: "INVALID_PROGRESS_INPUT", details: { field: "date" } }),
    );
  });
});

describe("quantidade da água no quadro (R1, R4)", () => {
  const boardQuestOf = (result: DayBoard, questId: QuestId) =>
    [...result.todo, ...result.done, ...result.skipped]
      .flatMap((group) => group.quests)
      .find((quest) => quest.questId === questId);
  const water2L = weekItemBuilder("water", { goal: 2 });

  it("na semana 1 a meta da barra é a versão mínima de 0,25 L", () => {
    const result = board({ amounts: [{ questId: "water", date: START, amount: 0 }] });

    expect(boardQuestOf(result, "water")?.amount).toEqual({ amount: 0, goal: 0.25, step: 0.25, progress: 0 });
  });

  it("na semana 4 a barra mede o total contra a meta de 2 L", () => {
    const result = board({
      weeks: [weekPlanBuilder(4, [water2L, PUSH_UPS])],
      date: day(22),
      today: day(22),
      amounts: [{ questId: "water", date: day(22), amount: 1.5 }],
    });

    expect(boardQuestOf(result, "water")?.amount).toEqual({
      amount: 1.5,
      goal: 2,
      step: 0.25,
      progress: 0.75,
    });
  });

  it("o progresso para em 1 quando o total passa da meta", () => {
    const result = board({ amounts: [{ questId: "water", date: START, amount: 0.75 }] });

    expect(boardQuestOf(result, "water")?.amount).toMatchObject({ amount: 0.75, progress: 1 });
  });

  it("sem registro o total é 0, e o registro de outro dia não entra", () => {
    const result = board({ amounts: [{ questId: "water", date: day(2), amount: 1 }] });

    expect(boardQuestOf(result, "water")?.amount).toMatchObject({ amount: 0, progress: 0 });
    expect(boardQuestOf(board(), "water")?.amount).toMatchObject({ amount: 0, progress: 0 });
  });

  it("as outras quests não têm quantidade", () => {
    expect(boardQuestOf(board(), "push_ups")?.amount).toBeNull();
  });

  it("a quantidade não conclui a quest: o estado vem só das conclusões", () => {
    const result = board({ amounts: [{ questId: "water", date: START, amount: 0.25 }] });

    expect(boardQuestOf(result, "water")?.status).toBe("todo");
    expect(result.fullDay).toBe(false);
  });
});
