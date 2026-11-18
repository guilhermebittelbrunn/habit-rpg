import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { questHistory } from "@/engine/insight";
import {
  applyReviewChoices,
  buildDayBoard,
  planAmountChange,
  planSessionLog,
  requireEditableQuest,
  reviewWeek,
  type WeekReviewInput,
} from "@/engine/progression";
import type {
  BoardQuest,
  CompletionRecord,
  DayBoard,
  LocalDate,
  ProgramQuest,
  QuestId,
  QuestStatusChange,
  ReviewChoices,
  SessionPlanGoal,
  WeekPlan,
} from "@/engine/types";
import { planCompletion, planUndo } from "@/engine/xp";
import {
  programInfoBuilder,
  programQuestBuilder,
  reviewInputBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;

function day(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

const DAY_34 = day(34);
const DAY_35 = day(35);
const DAY_36 = day(36);

const STILL: SessionPlanGoal = {
  kind: "session",
  start: { minutes: 15, speedKmh: 4.5 },
  target: { minutes: 30, speedKmh: 6.5 },
};

const WEEK_5: WeekPlan = weekPlanBuilder(5, [
  weekItemBuilder("no_smoking"),
  weekItemBuilder("water"),
  weekItemBuilder("treadmill", { goal: 15 }),
]);
const QUESTS: readonly ProgramQuest[] = [
  programQuestBuilder("no_smoking"),
  programQuestBuilder("water"),
  programQuestBuilder("treadmill", { goal: STILL }),
];

const NO_CHOICES: ReviewChoices = { acceptSuggestion: false, swaps: [], pause: [], remove: [] };

function reviewInput(overrides: Partial<WeekReviewInput> = {}): WeekReviewInput {
  return reviewInputBuilder({
    program: PROGRAM,
    week: WEEK_5,
    quests: QUESTS,
    completions: [],
    ...overrides,
  });
}

/** The status the review repository writes when the review is saved. */
function withStatusChanges(
  quests: readonly ProgramQuest[],
  changes: readonly QuestStatusChange[],
): ProgramQuest[] {
  return quests.map((quest) => {
    const change = changes.find((candidate) => candidate.questId === quest.questId);
    return change ? { ...quest, status: change.status, statusSince: change.date } : quest;
  });
}

/** Saves the week 5 review with the choices and returns the quests as stored after it. */
function savedReview(
  choices: Partial<ReviewChoices>,
  input: WeekReviewInput = reviewInput(),
): ProgramQuest[] {
  const result = reviewWeek(input);
  const swaps = choices.swaps ?? [];
  const offered = {
    ...result,
    quests: result.quests.map((review) => {
      const swap = swaps.find((candidate) => candidate.from === review.questId);
      return swap ? { ...review, swapOptions: [swap.to] } : review;
    }),
  };
  const applied = applyReviewChoices(input, offered, { ...NO_CHOICES, ...choices });
  return withStatusChanges(input.quests, applied.statusChanges);
}

function board(
  quests: readonly ProgramQuest[],
  overrides: { date?: LocalDate; completions?: readonly CompletionRecord[] } = {},
): DayBoard {
  return buildDayBoard({
    program: PROGRAM,
    weeks: [WEEK_5],
    quests,
    date: overrides.date ?? DAY_35,
    today: DAY_36,
    energy: null,
    completions: overrides.completions ?? [],
    skips: [],
  });
}

function boardQuest(dayBoard: DayBoard, questId: QuestId): BoardQuest {
  const quest = [...dayBoard.todo, ...dayBoard.done, ...dayBoard.skipped]
    .flatMap((group) => group.quests)
    .find((candidate) => candidate.questId === questId);
  if (!quest) throw new Error(`${questId} is not on the board`);
  return quest;
}

const doneOn = (questId: QuestId, date: LocalDate): CompletionRecord => ({ questId, date, minimal: false });

function editInput(quests: readonly ProgramQuest[], questId: QuestId, date: LocalDate = DAY_35) {
  return {
    program: PROGRAM,
    weeks: [WEEK_5],
    quests,
    questId,
    date,
    today: DAY_36,
    energy: null,
    completions: [] as CompletionRecord[],
    priorCompletions: 0,
    paidMilestones: [],
  };
}

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

const invalid = (field: string) => ({ code: "INVALID_PROGRESS_INPUT", details: { field } });

describe("a quest que saiu na revisão não aceita mudança (CD-R1)", () => {
  it("CD-R1: no Dia 36, depois de remover Sem cigarro na revisão da semana 5, o Dia 35 (ontem) mostra a quest sem edição e as outras editáveis", () => {
    const after = savedReview({ remove: ["no_smoking"] });
    const dayBoard = board(after);

    expect(dayBoard.access).toBe("yesterday");
    expect(boardQuest(dayBoard, "no_smoking")).toMatchObject({ status: "todo", editable: false });
    expect(boardQuest(dayBoard, "water")).toMatchObject({ status: "todo", editable: true });
    expect(boardQuest(dayBoard, "treadmill")).toMatchObject({ editable: true });
  });

  it("CD-R1: quest trocada na revisão fecha no Dia 35", () => {
    const after = savedReview({ swaps: [{ from: "no_smoking", to: "reading" }] });

    expect(after.find((quest) => quest.questId === "no_smoking")?.status).toBe("removed");
    expect(boardQuest(board(after), "no_smoking")).toMatchObject({ editable: false });
    expect(boardQuest(board(after), "water")).toMatchObject({ editable: true });
  });

  it("CD-R1: quest pausada na revisão fecha no Dia 35", () => {
    const after = savedReview({ pause: ["treadmill"] });

    expect(boardQuest(board(after), "treadmill")).toMatchObject({ editable: false });
    expect(boardQuest(board(after), "no_smoking")).toMatchObject({ editable: true });
  });

  it("CD-R1: com a revisão adiada, a quest ativa continua editável no Dia 35", () => {
    const dayBoard = board(QUESTS);

    expect(dayBoard.todo.flatMap((group) => group.quests).every((quest) => quest.editable)).toBe(true);
    expect(() => planCompletion(editInput(QUESTS, "no_smoking"))).not.toThrow();
  });
});

describe("os planos de mudança recusam a quest fechada (CD-R2)", () => {
  const removed = savedReview({ remove: ["no_smoking", "water"] });
  const paused = savedReview({ pause: ["treadmill"] });

  it("CD-R2: concluir a quest removida no Dia 35 lança INVALID_PROGRESS_INPUT (quest)", () => {
    expect(thrown(() => planCompletion(editInput(removed, "no_smoking")))).toMatchObject(invalid("quest"));
  });

  it("CD-R2: desfazer a conclusão da quest removida no Dia 35 lança", () => {
    const input = { ...editInput(removed, "no_smoking"), completions: [doneOn("no_smoking", DAY_35)] };

    expect(thrown(() => planUndo(input))).toMatchObject(invalid("quest"));
  });

  it("CD-R2: tocar a água removida no Dia 35 lança", () => {
    const input = { ...editInput(removed, "water"), current: 0.5, direction: "add" as const };

    expect(thrown(() => planAmountChange(input))).toMatchObject(invalid("quest"));
    expect(thrown(() => planAmountChange({ ...input, direction: "remove" }))).toMatchObject(invalid("quest"));
  });

  it("CD-R2: registrar a esteira pausada no Dia 35 lança", () => {
    const input = { ...editInput(paused, "treadmill"), entry: { kind: "distance" as const, distanceKm: 2 } };

    expect(thrown(() => planSessionLog(input))).toMatchObject(invalid("quest"));
  });

  it("CD-R2: pular a quest removida no Dia 35 lança (requireEditableQuest)", () => {
    const input = {
      program: PROGRAM,
      quests: removed,
      today: DAY_36,
      date: DAY_35,
      questId: "no_smoking" as const,
    };

    expect(thrown(() => requireEditableQuest(input))).toMatchObject(invalid("quest"));
    expect(() => requireEditableQuest({ ...input, questId: "treadmill" })).not.toThrow();
  });

  it("CD-R2: quest removida em anteontem lança com field date", () => {
    expect(thrown(() => planCompletion(editInput(removed, "no_smoking", DAY_34)))).toMatchObject(
      invalid("date"),
    );
    expect(
      thrown(() =>
        requireEditableQuest({
          program: PROGRAM,
          quests: removed,
          today: DAY_36,
          date: DAY_34,
          questId: "no_smoking",
        }),
      ),
    ).toMatchObject(invalid("date"));
  });
});

describe("o que foi feito antes da revisão continua contando (CD-R3)", () => {
  const completions = [doneOn("no_smoking", day(31)), doneOn("no_smoking", DAY_35)];
  const input = reviewInput({ completions });
  const after = savedReview({ remove: ["no_smoking"] }, input);

  function history(quests: readonly ProgramQuest[]) {
    return questHistory({
      program: PROGRAM,
      weeks: [WEEK_5],
      quests,
      completions,
      today: DAY_36,
      questId: "no_smoking",
    });
  }

  it("CD-R3: com conclusão no Dia 35, a quest removida aparece feita e sem edição", () => {
    expect(boardQuest(board(after, { completions }), "no_smoking")).toMatchObject({
      status: "done",
      editable: false,
    });
  });

  it("CD-R3: a taxa da semana 5 da quest removida é a mesma antes e depois da revisão", () => {
    const reviewed = reviewWeek(input).quests.find((review) => review.questId === "no_smoking");
    const week5After = history(after).weeks.find((week) => week.weekNumber === 5);

    expect(reviewed).toMatchObject({ done: 2, scheduled: 7 });
    expect(week5After).toMatchObject({ done: 2, scheduled: 7 });
    expect(history(after).rate).toEqual(history(QUESTS).rate);
  });

  it("CD-R3: a semana 5 no histórico da quest removida é a mesma antes e depois da revisão", () => {
    const week5 = (quests: readonly ProgramQuest[]) =>
      history(quests).weeks.find((week) => week.weekNumber === 5);
    const tally = (quests: readonly ProgramQuest[]) => {
      const { done, missed } = history(quests).calendar;
      return { done, missed };
    };

    expect(week5(after)).toEqual(week5(QUESTS));
    expect(tally(after)).toEqual(tally(QUESTS));
  });

  it("CD-R3: sem conclusão no Dia 35, a quest removida continua a fazer no quadro", () => {
    const withoutLastDay = [doneOn("no_smoking", day(31))];
    const removed = savedReview({ remove: ["no_smoking"] }, reviewInput({ completions: withoutLastDay }));

    expect(boardQuest(board(removed, { completions: withoutLastDay }), "no_smoking")).toMatchObject({
      status: "todo",
      editable: false,
    });
  });
});

describe("graduada e encerrada seguem editáveis no último dia (CD-R4, provisória)", () => {
  it("CD-R4: quest graduada na revisão continua editável no Dia 35 (provisória)", () => {
    const completions = Array.from({ length: 7 }, (_, offset) => doneOn("water", day(29 + offset)));
    const input = reviewInput({
      completions,
      notes: { water: { automaticity: 8, liking: null } },
      previous: { water: { done: 7, scheduled: 7, automaticity: 9, liking: null } },
    });
    const after = savedReview({}, input);

    expect(after.find((quest) => quest.questId === "water")).toMatchObject({
      status: "graduated",
      statusSince: DAY_35,
    });
    expect(boardQuest(board(after, { completions }), "water")).toMatchObject({
      status: "done",
      editable: true,
    });
    expect(() => planUndo({ ...editInput(after, "water"), completions })).not.toThrow();
  });
});

describe("o dia editável continua sendo hoje e ontem (CD-R5)", () => {
  it("CD-R5: quest ativa em anteontem não é editável no quadro", () => {
    const dayBoard = board(QUESTS, { date: DAY_34 });

    expect(dayBoard.access).toBe("past");
    expect(boardQuest(dayBoard, "water")).toMatchObject({ editable: false });
  });

  it("CD-R5: quest ativa hoje é editável no quadro", () => {
    const dayBoard = buildDayBoard({
      program: PROGRAM,
      weeks: [weekPlanBuilder(6, WEEK_5.items)],
      quests: QUESTS,
      date: DAY_36,
      today: DAY_36,
      energy: null,
      completions: [],
      skips: [],
    });

    expect(boardQuest(dayBoard, "water")).toMatchObject({ editable: true });
  });
});

describe("dia completo no último dia da semana revisada depois da revisão (CD-Q5)", () => {
  const fullDayOf = (plan: ReturnType<typeof planCompletion>) =>
    plan.days.find((dayXp) => dayXp.date === DAY_35)?.entries.some((entry) => entry.kind === "full_day");

  it("CD-Q5: com a quest removida sem conclusão no Dia 35, concluir as outras em ontem não fecha o dia completo", () => {
    const after = savedReview({ remove: ["no_smoking"] });
    const others = [doneOn("water", DAY_35)];
    const plan = planCompletion({ ...editInput(after, "treadmill"), completions: others });
    const completions = [...others, doneOn("treadmill", DAY_35)];

    expect(fullDayOf(plan)).toBe(false);
    expect(board(after, { completions }).fullDay).toBe(false);
    expect(boardQuest(board(after, { completions }), "no_smoking")).toMatchObject({
      status: "todo",
      editable: false,
    });
  });

  it("CD-Q5: com a quest removida já concluída no Dia 35, concluir as outras em ontem fecha o dia completo", () => {
    const before = [doneOn("no_smoking", DAY_35)];
    const after = savedReview({ remove: ["no_smoking"] }, reviewInput({ completions: before }));
    const others = [...before, doneOn("water", DAY_35)];
    const plan = planCompletion({ ...editInput(after, "treadmill"), completions: others });

    expect(fullDayOf(plan)).toBe(true);
    expect(board(after, { completions: [...others, doneOn("treadmill", DAY_35)] }).fullDay).toBe(true);
  });
});
