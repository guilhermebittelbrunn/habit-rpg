import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { applyReviewChoices, phaseChangeCelebration, reviewWeek, weekStartDate } from "@/engine/progression";
import type {
  AttributeScores,
  CompletionRecord,
  LocalDate,
  QuestId,
  QuestReview,
  ReviewOutcome,
  WeekReviewResult,
  XpEntry,
} from "@/engine/types";
import {
  type CelebrationEvent,
  type CelebrationMarks,
  type CompletionCelebrationInput,
  completionCelebrations,
  currentAttributes,
  dayCompleteSummary,
  levelProgress,
  levelTier,
  markCelebrations,
  overallStreak,
  type ReviewCelebrationInput,
  reviewCelebrations,
  xpForLevel,
} from "@/engine/xp";
import {
  profileBuilder,
  programInfoBuilder,
  programQuestBuilder,
  reviewInputBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;
const DAY1: AttributeScores = profileBuilder().day1Attributes;
const NO_MARKS: CelebrationMarks = { dayCompleteOn: null, level: null, streakMilestoneOn: null };

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

function daysUpTo(last: number): number[] {
  return Array.from({ length: last }, (_, index) => index + 1);
}

function doneOn(questId: QuestId, days: readonly number[], minimal = false): CompletionRecord[] {
  return days.map((dayNumber) => ({ questId, date: day(dayNumber), minimal }));
}

function ledger(
  kind: XpEntry["kind"],
  amount: number,
  date: LocalDate,
): Pick<XpEntry, "kind" | "amount" | "date"> {
  return { kind, amount, date };
}

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

const kinds = (events: readonly CelebrationEvent[]) => events.map((event) => event.kind);

const PUSH_UPS_TWICE = weekItemBuilder("push_ups", { goal: 10, frequency: 2, days: [0, 3] });
const TWO_QUESTS = {
  weeks: [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("push_ups", { goal: 10 })])],
  quests: [programQuestBuilder("water"), programQuestBuilder("push_ups")],
};

/** Day 3 is today; water is done and push-ups is the last quest of the day. */
function completion(overrides: Partial<CompletionCelebrationInput> = {}): CompletionCelebrationInput {
  const completionsBefore = [...doneOn("water", [1, 2, 3]), ...doneOn("push_ups", [1, 2])];
  return {
    program: PROGRAM,
    ...TWO_QUESTS,
    date: day(3),
    today: day(3),
    completionsBefore,
    completions: [...completionsBefore, ...doneOn("push_ups", [3])],
    xpEntries: [],
    totalXpBefore: 400,
    totalXpAfter: 460,
    marks: NO_MARKS,
    day1: DAY1,
    ...overrides,
  };
}

describe("faixa de nível (R218)", () => {
  it("níveis 1 a 4 são a faixa 1, 5 a 8 a 2, 9 a 12 a 3, 13 em diante a 4", () => {
    expect([1, 4, 5, 8, 9, 12, 13, 15, 40].map(levelTier)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 4]);
  });

  it("abaixo do nível 1 vale a faixa 1", () => {
    expect(levelTier(0)).toBe(1);
  });

  it("as faixas abrem em 1.000, 3.240 e 6.760 XP, como no PRODUCT-SPEC", () => {
    expect([xpForLevel(5), xpForLevel(9), xpForLevel(13)]).toEqual([1000, 3240, 6760]);
  });
});

describe("subiu de nível (R219)", () => {
  const levelOf = (overrides: Partial<CompletionCelebrationInput>) =>
    completionCelebrations(completion({ date: day(2), ...overrides })).filter(
      (event) => event.kind === "level_up",
    );

  it("2.540 → 2.565 XP com nada celebrado dá o nível 8, faixa 2, sem faixa nova (sinal de pronto)", () => {
    expect(levelOf({ totalXpBefore: 2540, totalXpAfter: 2565 })).toEqual([
      expect.objectContaining({ kind: "level_up", level: 8, tier: 2, opensTier: false }),
    ]);
  });

  it("2.565 → 2.590 XP não cruza nível", () => {
    expect(levelOf({ totalXpBefore: 2565, totalXpAfter: 2590 })).toEqual([]);
  });

  it("desfazer e refazer não repete: com o nível 8 já celebrado, 2.540 → 2.565 não dá", () => {
    expect(
      levelOf({
        totalXpBefore: 2540,
        totalXpAfter: 2565,
        marks: { ...NO_MARKS, dayCompleteOn: null, level: 8 },
      }),
    ).toEqual([]);
  });

  it("990 → 1.025 XP dá o nível 5 e abre a faixa 2", () => {
    expect(levelOf({ totalXpBefore: 990, totalXpAfter: 1025 })).toEqual([
      expect.objectContaining({ level: 5, tier: 2, opensTier: true }),
    ]);
  });

  it("150 → 650 XP pula do nível 1 ao 4 e mostra só o 4", () => {
    expect(levelOf({ totalXpBefore: 150, totalXpAfter: 650 }).map((event) => event.level)).toEqual([4]);
  });

  it("com a marca ausente, nível 7 antes e 7 depois não dá", () => {
    expect(levelOf({ totalXpBefore: 1960, totalXpAfter: 1990 })).toEqual([]);
  });

  it("uma marca abaixo do nível de antes não muda a base: 2.540 → 2.565 com a marca 2 dá o 8 sem faixa nova", () => {
    expect(
      levelOf({
        totalXpBefore: 2540,
        totalXpAfter: 2565,
        marks: { ...NO_MARKS, dayCompleteOn: null, level: 2 },
      }),
    ).toEqual([expect.objectContaining({ level: 8, opensTier: false })]);
  });

  it("o evento traz o progresso do total depois e os atributos atuais", () => {
    const input = completion({ date: day(2), totalXpBefore: 2540, totalXpAfter: 2565 });
    const [event] = levelOf(input);

    expect(event).toMatchObject({
      totalXp: 2565,
      progress: levelProgress(2565),
      attributes: currentAttributes(DAY1, input.completions),
    });
    expect(event).toMatchObject({ progress: { level: 8, levelXp: 5, nextLevelXp: 680 } });
  });
});

describe("dia completo (R220)", () => {
  it("a última quest de hoje dá o evento", () => {
    expect(kinds(completionCelebrations(completion()))).toEqual(["day_complete"]);
  });

  it("uma quest que não é a última não dá", () => {
    const completionsBefore = doneOn("water", [1, 2]);
    expect(
      completionCelebrations(
        completion({ completionsBefore, completions: [...completionsBefore, ...doneOn("water", [3])] }),
      ),
    ).toEqual([]);
  });

  it("a última quest de ontem não dá (provisória: só hoje)", () => {
    expect(completionCelebrations(completion({ today: day(4) }))).toEqual([]);
  });

  it("com o dia já mostrado não dá de novo", () => {
    expect(
      completionCelebrations(completion({ marks: { ...NO_MARKS, dayCompleteOn: day(3), level: null } })),
    ).toEqual([]);
  });

  it("a marca de outro dia não segura o dia de hoje", () => {
    expect(
      kinds(
        completionCelebrations(completion({ marks: { ...NO_MARKS, dayCompleteOn: day(2), level: null } })),
      ),
    ).toEqual(["day_complete"]);
  });

  it("dia sem quest agendada não dá", () => {
    const weeks = [weekPlanBuilder(1, [PUSH_UPS_TWICE])];
    const quests = [programQuestBuilder("push_ups")];

    expect(
      completionCelebrations(
        completion({ weeks, quests, completionsBefore: [], completions: doneOn("water", [3]) }),
      ),
    ).toEqual([]);
  });

  it("quest fora da agenda concluída num dia já completo não dá", () => {
    const weeks = [weekPlanBuilder(1, [weekItemBuilder("water"), PUSH_UPS_TWICE])];
    const completionsBefore = doneOn("water", [3]);

    expect(
      completionCelebrations(
        completion({
          weeks,
          completionsBefore,
          completions: [...completionsBefore, ...doneOn("push_ups", [3])],
        }),
      ),
    ).toEqual([]);
  });

  it("a versão mínima no dia difícil também completa o dia (R120)", () => {
    const completionsBefore = [...doneOn("water", [3], true)];

    expect(
      kinds(
        completionCelebrations(
          completion({
            completionsBefore,
            completions: [...completionsBefore, ...doneOn("push_ups", [3], true)],
          }),
        ),
      ),
    ).toEqual(["day_complete"]);
  });
});

describe("ordem (R221)", () => {
  it("a última quest que cruza o nível 8 devolve o dia completo e depois o nível", () => {
    expect(kinds(completionCelebrations(completion({ totalXpBefore: 2540, totalXpAfter: 2590 })))).toEqual([
      "day_complete",
      "level_up",
    ]);
  });
});

describe("resumo do dia (R223)", () => {
  const FOUR_QUESTS = {
    weeks: [
      weekPlanBuilder(1, [
        weekItemBuilder("water"),
        weekItemBuilder("push_ups", { goal: 10 }),
        weekItemBuilder("reading", { goal: 5 }),
        weekItemBuilder("sit_ups", { goal: 10 }),
      ]),
    ],
    quests: ["water", "push_ups", "reading", "sit_ups"].map((id) => programQuestBuilder(id as QuestId)),
  };
  const ids: QuestId[] = ["water", "push_ups", "reading", "sit_ups"];
  const completions = ids.flatMap((id) => doneOn(id, [1, 2]));
  const dayEntries = (date: LocalDate) => [
    ...ids.flatMap(() => [ledger("quest", 25, date), ledger("start_bonus", 10, date)]),
    ledger("full_day", 25, date),
  ];
  const summary = () =>
    dayCompleteSummary({
      program: PROGRAM,
      ...FOUR_QUESTS,
      date: day(2),
      completions,
      xpEntries: [
        ...dayEntries(day(1)),
        ...dayEntries(day(2)),
        ledger("week", 100, day(2)),
        ledger("graduation", 200, day(2)),
      ],
      totalXp: 2575,
    });

  it("4 quests de 35 XP e o dia completo dão 165: 140 das quests e 25 de bônus", () => {
    expect(summary().xp).toEqual({ total: 165, quests: 140, bonus: 25 });
  });

  it("o marco de sequência entra no bônus do dia", () => {
    const withMilestone = dayCompleteSummary({
      program: PROGRAM,
      ...FOUR_QUESTS,
      date: day(2),
      completions,
      xpEntries: [...dayEntries(day(2)), ledger("streak_milestone", 50, day(2))],
      totalXp: 0,
    });

    expect(withMilestone.xp).toEqual({ total: 215, quests: 140, bonus: 75 });
  });

  it("traz o Dia N de 66, as quests agendadas, a sequência até o dia e o nível do total", () => {
    expect(summary()).toEqual({
      date: day(2),
      dayNumber: 2,
      totalDays: 66,
      questCount: 4,
      xp: { total: 165, quests: 140, bonus: 25 },
      streak: overallStreak({ program: PROGRAM, ...FOUR_QUESTS, completions, today: day(2) }),
      totalXp: 2575,
      level: levelProgress(2575),
    });
    expect(summary().streak).toBe(2);
  });
});

function questReview(questId: QuestId, outcome: ReviewOutcome): QuestReview {
  return {
    questId,
    outcome,
    done: 7,
    scheduled: 7,
    rate: 1,
    automaticity: 9,
    liking: null,
    sleepLimited: false,
    suggestsNewQuest: false,
    askToChange: false,
    swapOptions: [],
  };
}

function graduation(questId: QuestId): XpEntry {
  return { kind: "graduation", amount: 200, date: day(28), questId, weekNumber: 4, streakDays: null };
}

const WEEK_BONUS: XpEntry = {
  kind: "week",
  amount: 100,
  date: day(28),
  questId: null,
  weekNumber: 4,
  streakDays: null,
};

function applied(overrides: Partial<WeekReviewResult> = {}): WeekReviewResult {
  return {
    weekNumber: 4,
    done: 14,
    scheduled: 14,
    quests: [questReview("water", "graduate"), questReview("push_ups", "advance")],
    statusChanges: [],
    nextWeek: weekPlanBuilder(5, [weekItemBuilder("push_ups", { goal: 10 })]),
    suggestion: null,
    xp: [WEEK_BONUS, graduation("water")],
    addedQuests: [],
    ...overrides,
  };
}

function review(overrides: Partial<ReviewCelebrationInput> = {}): ReviewCelebrationInput {
  return {
    applied: applied(),
    completions: doneOn("water", [1, 2, 3]),
    totalXpBefore: 400,
    totalXpAfter: 600,
    marks: NO_MARKS,
    day1: DAY1,
    ...overrides,
  };
}

describe("revisão (R222)", () => {
  it("uma graduação sem sugestão aceita deixa a vaga aberta e paga 200", () => {
    expect(reviewCelebrations(review())).toEqual([
      { kind: "graduation", questId: "water", xp: 200, slot: { kind: "open" } },
    ]);
  });

  it("a sugestão aceita ocupa a vaga, com a semana em que começa", () => {
    const suggestion = programQuestBuilder("reading", {
      origin: "suggestion",
      startDate: weekStartDate(START, 5),
    });
    const swap = programQuestBuilder("sit_ups", { origin: "swap" });

    expect(reviewCelebrations(review({ applied: applied({ addedQuests: [swap, suggestion] }) }))).toEqual([
      {
        kind: "graduation",
        questId: "water",
        xp: 200,
        slot: { kind: "filled", questId: "reading", weekNumber: 5 },
      },
    ]);
  });

  it("com duas graduações, só a primeira leva a vaga da sugestão", () => {
    const suggestion = programQuestBuilder("reading", { origin: "suggestion" });
    const result = applied({
      quests: [questReview("water", "graduate"), questReview("push_ups", "graduate")],
      xp: [WEEK_BONUS, graduation("water"), graduation("push_ups")],
      addedQuests: [suggestion],
    });

    expect(reviewCelebrations(review({ applied: result }))).toEqual([
      expect.objectContaining({
        questId: "water",
        slot: { kind: "filled", questId: "reading", weekNumber: 5 },
      }),
      expect.objectContaining({ questId: "push_ups", xp: 200, slot: { kind: "open" } }),
    ]);
  });

  it("sem graduação e sem nível novo não há celebração", () => {
    expect(
      reviewCelebrations(
        review({ applied: applied({ quests: [questReview("push_ups", "advance")], xp: [] }) }),
      ),
    ).toEqual([]);
  });

  it("semana +100 e graduação +200 cruzando um nível: o hábito e depois o nível (provisória)", () => {
    expect(kinds(reviewCelebrations(review({ totalXpBefore: 2400, totalXpAfter: 2700 })))).toEqual([
      "graduation",
      "level_up",
    ]);
  });

  it("revisão que só cruza nível pelo bônus da semana mostra só o nível", () => {
    const events = reviewCelebrations(
      review({
        applied: applied({ quests: [questReview("push_ups", "advance")], xp: [WEEK_BONUS] }),
        totalXpBefore: 2500,
        totalXpAfter: 2600,
      }),
    );

    expect(events).toEqual([expect.objectContaining({ kind: "level_up", level: 8 })]);
  });

  it("a graduação vinda da revisão real do motor vira um hábito formado com o XP dela", () => {
    const week = weekPlanBuilder(5, [
      weekItemBuilder("reading", { goal: 5, frequency: 5, days: [0, 1, 2, 3, 4] }),
      PUSH_UPS_TWICE,
    ]);
    const start = weekStartDate(START, 5);
    const at = (offsets: readonly number[], questId: QuestId) =>
      offsets.map((offset) => ({ questId, date: addDays(start, offset), minimal: false }));
    const input = reviewInputBuilder({
      program: PROGRAM,
      week,
      quests: [programQuestBuilder("reading"), programQuestBuilder("push_ups")],
      completions: [...at([0, 1, 2, 3, 4], "reading"), ...at([0], "push_ups")],
      notes: { reading: { automaticity: 8, liking: null } },
      previous: { reading: { done: 5, scheduled: 5, automaticity: 9, liking: null } },
    });
    const result = reviewWeek(input);
    const choices = { acceptSuggestion: false, swaps: [], pause: [], remove: [] };

    expect(
      reviewCelebrations(review({ applied: applyReviewChoices(input, result, choices), totalXpAfter: 400 })),
    ).toEqual([{ kind: "graduation", questId: "reading", xp: 200, slot: { kind: "open" } }]);
  });
});

describe("marco do contrato (MS-R7)", () => {
  const WATER_ONLY = {
    weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
    quests: [programQuestBuilder("water")],
  };
  const CONTRACT_7 = { ...PROGRAM, streakContract: 7 as const };

  /** Day 7 is today and water is its only quest; the completion of Day 7 pays the 7-day contract. */
  function seventhDay(overrides: Partial<CompletionCelebrationInput> = {}): CompletionCelebrationInput {
    const completionsBefore = doneOn("water", [1, 2, 3, 4, 5, 6]);
    return completion({
      program: CONTRACT_7,
      ...WATER_ONLY,
      date: day(7),
      today: day(7),
      completionsBefore,
      completions: [...completionsBefore, ...doneOn("water", [7])],
      xpEntries: [ledger("full_day", 25, day(7)), ledger("streak_milestone", 50, day(7))],
      ...overrides,
    });
  }
  const milestones = (events: readonly CelebrationEvent[]) =>
    events.filter((event) => event.kind === "streak_milestone");

  it("a conclusão que leva o streak ao contrato de 7 celebra o marco com +50 XP depois do dia completo e do nível", () => {
    const events = completionCelebrations(seventhDay({ totalXpBefore: 990, totalXpAfter: 1100 }));

    expect(kinds(events)).toEqual(["day_complete", "level_up", "streak_milestone"]);
    expect(milestones(events)).toEqual([
      { kind: "streak_milestone", date: day(7), contract: 7, xp: 50, streak: 7, reached: [7] },
    ]);
  });

  it("com contrato de 14, o streak de 14 celebra +100 e lista 7 e 14 como atingidos", () => {
    const completionsBefore = doneOn("water", daysUpTo(13));
    const events = completionCelebrations(
      seventhDay({
        program: { ...PROGRAM, streakContract: 14 },
        date: day(14),
        today: day(14),
        completionsBefore,
        completions: [...completionsBefore, ...doneOn("water", [14])],
        xpEntries: [ledger("streak_milestone", 100, day(14))],
      }),
    );

    expect(milestones(events)).toEqual([
      { kind: "streak_milestone", date: day(14), contract: 14, xp: 100, streak: 14, reached: [7, 14] },
    ]);
  });

  it("não repete o marco já mostrado na mesma data (desfazer e refazer)", () => {
    const marks = { ...NO_MARKS, dayCompleteOn: day(7), streakMilestoneOn: day(7) };

    expect(milestones(completionCelebrations(seventhDay({ marks })))).toEqual([]);
  });

  it("sem contrato não há marco, mesmo com o ledger trazendo um", () => {
    expect(milestones(completionCelebrations(seventhDay({ program: PROGRAM })))).toEqual([]);
  });

  it("sem marco pago no ledger não há tela", () => {
    expect(milestones(completionCelebrations(seventhDay({ xpEntries: [] })))).toEqual([]);
  });

  it("marco pago ao completar ontem também celebra, com a data de ontem", () => {
    const events = completionCelebrations(seventhDay({ today: day(8) }));

    expect(kinds(events)).toEqual(["streak_milestone"]);
    expect(milestones(events)[0]).toMatchObject({ date: day(7), streak: 7 });
  });

  it("com mais de um marco no ledger, vale o de data mais recente", () => {
    const xpEntries = [ledger("streak_milestone", 50, day(7)), ledger("streak_milestone", 50, day(5))];

    expect(milestones(completionCelebrations(seventhDay({ xpEntries })))[0]).toMatchObject({ date: day(7) });
  });

  it("markCelebrations guarda a data do marco", () => {
    const [milestone] = milestones(completionCelebrations(seventhDay()));

    expect(markCelebrations(NO_MARKS, milestone ? [milestone] : [])).toEqual({
      ...NO_MARKS,
      streakMilestoneOn: day(7),
    });
  });
});

describe("marcas", () => {
  const summary = dayCompleteSummary({
    program: PROGRAM,
    ...TWO_QUESTS,
    date: day(3),
    completions: completion().completions,
    xpEntries: [],
    totalXp: 0,
  });
  const levelUp = (level: number): CelebrationEvent => ({
    kind: "level_up",
    level,
    tier: levelTier(level),
    opensTier: false,
    totalXp: xpForLevel(level),
    progress: levelProgress(xpForLevel(level)),
    attributes: DAY1,
  });

  it("o dia completo grava o dia", () => {
    expect(markCelebrations(NO_MARKS, [{ kind: "day_complete", summary }])).toEqual({
      ...NO_MARKS,
      dayCompleteOn: day(3),
    });
  });

  it("o nível grava o maior entre a marca e o evento", () => {
    expect(markCelebrations({ ...NO_MARKS, dayCompleteOn: day(1), level: 5 }, [levelUp(8)])).toEqual({
      ...NO_MARKS,
      dayCompleteOn: day(1),
      level: 8,
    });
  });

  it("sem evento as marcas ficam como vieram", () => {
    const marks = { ...NO_MARKS, dayCompleteOn: day(1), level: 5 };

    expect(markCelebrations(marks, [])).toEqual(marks);
  });

  it("a troca de fase não muda as marcas: a fase vista fica no programa", () => {
    const marks = { ...NO_MARKS, dayCompleteOn: day(21), level: 5 };
    const phase: CelebrationEvent = {
      kind: "phase_change",
      ...phaseChangeCelebration(PROGRAM, day(22), "building"),
    };

    expect(markCelebrations(marks, [phase])).toEqual(marks);
  });
});

describe("determinismo e entrada inválida", () => {
  it("a mesma entrada dá os mesmos eventos", () => {
    const input = completion({ totalXpBefore: 2540, totalXpAfter: 2590 });

    expect(completionCelebrations(input)).toEqual(completionCelebrations(input));
  });

  it("recusa a data 2026-02-30", () => {
    expect(thrown(() => completionCelebrations(completion({ date: "2026-02-30" })))).toMatchObject({
      code: "INVALID_PROGRESS_INPUT",
      details: { field: "date" },
    });
  });

  it("recusa hoje fora do formato", () => {
    expect(thrown(() => completionCelebrations(completion({ today: "11/11/2026" })))).toMatchObject({
      code: "INVALID_PROGRESS_INPUT",
      details: { field: "date" },
    });
  });
});
