import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { QUEST_CATALOG } from "@/engine/catalog";
import { EngineError } from "@/engine/errors";
import { composePlan, planGoal } from "@/engine/planner";
import {
  addWeekDay,
  applyReviewChoices,
  dayAccess,
  daysUntilStart,
  goalAt,
  nextFrequency,
  pendingReview,
  programDayNumber,
  programPhase,
  programWeekOf,
  questOccurrences,
  questsForDay,
  questWeekNumber,
  rampLength,
  removeWeekDay,
  requireEditableDay,
  rescueStartsOn,
  reviewWeek,
  type WeekReviewInput,
  weekDates,
  weekStartDate,
} from "@/engine/progression";
import type {
  CompletionRecord,
  HealthDataSource,
  LocalDate,
  PastQuestReview,
  PlanGoal,
  ProgramQuest,
  Quest,
  QuestId,
  QuestNotes,
  QuestReview,
  WeekItem,
  WeekPlan,
  WeekReviewResult,
} from "@/engine/types";
import { overallStreak } from "@/engine/xp";
import {
  baselineBuilder,
  plannerInputBuilder,
  planToProgram,
  profileBuilder,
  programInfoBuilder,
  programQuestBuilder,
  reviewInputBuilder,
  signalsBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;

function quest(id: QuestId): Quest {
  const found = QUEST_CATALOG.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`unknown quest ${id}`);
  return found;
}

function dateIn(weekNumber: number, offset: number): LocalDate {
  return addDays(weekStartDate(START, weekNumber), offset);
}

function doneOn(questId: QuestId, weekNumber: number, offsets: readonly number[]): CompletionRecord[] {
  return offsets.map((offset) => ({ questId, date: dateIn(weekNumber, offset), minimal: false }));
}

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

interface ReviewCase {
  weekNumber?: number;
  item?: Partial<WeekItem>;
  state?: Partial<ProgramQuest>;
  doneOffsets?: readonly number[];
  notes?: QuestNotes;
  previous?: PastQuestReview;
  sleepHours?: number | null;
  sleepSource?: HealthDataSource | null;
}

function reviewCase(questId: QuestId, review: ReviewCase = {}): WeekReviewInput {
  const weekNumber = review.weekNumber ?? 1;
  return reviewInputBuilder({
    program: PROGRAM,
    week: weekPlanBuilder(weekNumber, [weekItemBuilder(questId, review.item)]),
    quests: [programQuestBuilder(questId, review.state)],
    completions: doneOn(questId, weekNumber, review.doneOffsets ?? []),
    notes: review.notes ? { [questId]: review.notes } : {},
    previous: review.previous ? { [questId]: review.previous } : {},
    sleepHours: review.sleepHours ?? null,
    sleepSource: review.sleepSource === undefined ? "appleHealth" : review.sleepSource,
  });
}

function reviewOf(result: WeekReviewResult, questId: QuestId): QuestReview {
  const found = result.quests.find((review) => review.questId === questId);
  if (!found) throw new Error(`quest ${questId} not reviewed`);
  return found;
}

function nextItemOf(result: WeekReviewResult, questId: QuestId): WeekItem | undefined {
  return result.nextWeek?.items.find((item) => item.questId === questId);
}

const PUSH_UPS_WEEK: Partial<WeekItem> = { goal: 10, frequency: 2, days: [0, 3] };
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

describe("calendário do programa (R86 a R89)", () => {
  it("2026-11-09 é o Dia 1 e 2027-01-13 é o Dia 66 de um programa que começa em 2026-11-09", () => {
    expect(programDayNumber(START, "2026-11-09")).toBe(1);
    expect(programDayNumber(START, "2027-01-13")).toBe(66);
  });

  it("o Dia 7 fecha a semana 1 e o Dia 8 abre a semana 2", () => {
    expect(programWeekOf(START, addDays(START, 6))).toBe(1);
    expect(programWeekOf(START, addDays(START, 7))).toBe(2);
  });

  it("o Dia 22 abre a semana 4", () => {
    expect(programWeekOf(START, addDays(START, 21))).toBe(4);
    expect(weekStartDate(START, 4)).toBe(addDays(START, 21));
  });

  it("a semana 10 tem 3 dias", () => {
    expect(weekDates(PROGRAM, 10)).toEqual(["2027-01-11", "2027-01-12", "2027-01-13"]);
  });

  it("nenhuma ocorrência cai depois do Dia 66", () => {
    const weeks = [weekPlanBuilder(1, [weekItemBuilder("water")])];

    const dates = questOccurrences(PROGRAM, weeks, "water", "2027-03-01");

    expect(dates).toHaveLength(66);
    expect(dates[dates.length - 1]).toBe("2027-01-13");
  });

  it("quest que entrou na semana 4 está na sua semana 1 durante a semana 4 do programa", () => {
    const joined = programQuestBuilder("study", { startDate: weekStartDate(START, 4) });

    expect(questWeekNumber(PROGRAM, joined, 4)).toBe(1);
    expect(questWeekNumber(PROGRAM, joined, 7)).toBe(4);
  });

  it("Dia 21 é fundação, Dia 22 é construção, Dia 45 é consolidação", () => {
    expect(programPhase(1)).toBe("foundation");
    expect(programPhase(21)).toBe("foundation");
    expect(programPhase(22)).toBe("building");
    expect(programPhase(44)).toBe("building");
    expect(programPhase(45)).toBe("consolidation");
    expect(programPhase(66)).toBe("consolidation");
    expect(programPhase(67)).toBe("after");
  });
});

describe("rampa (R90 a R99)", () => {
  const pushUpsDay = (weekNumber: number) =>
    questsForDay({
      program: PROGRAM,
      weeks: [weekPlanBuilder(weekNumber, [weekItemBuilder("push_ups", PUSH_UPS_WEEK)])],
      quests: [programQuestBuilder("push_ups")],
      date: dateIn(weekNumber, 0),
      energy: null,
    });

  it("nas semanas 1 a 3 da quest as flexões pedem 1 flexão", () => {
    for (const weekNumber of [1, 2, 3]) {
      expect(pushUpsDay(weekNumber)).toEqual([
        expect.objectContaining({ dayGoal: 1, weekGoal: 10, minimalPhase: true }),
      ]);
    }
  });

  it("na semana 4 da quest as flexões pedem a meta da rampa", () => {
    expect(pushUpsDay(4)).toEqual([
      expect.objectContaining({ dayGoal: 10, weekGoal: 10, minimalPhase: false, questWeek: 4 }),
    ]);
  });

  it("quest que entrou na semana 4 do programa pede a versão mínima nas suas semanas 1 a 3", () => {
    const [day] = questsForDay({
      program: PROGRAM,
      weeks: [weekPlanBuilder(6, [weekItemBuilder("push_ups", PUSH_UPS_WEEK)])],
      quests: [programQuestBuilder("push_ups", { startDate: weekStartDate(START, 4) })],
      date: dateIn(6, 0),
      energy: null,
    });

    expect(day).toMatchObject({ dayGoal: 1, minimalPhase: true, questWeek: 3 });
  });

  it("o acordar não tem fase de versão mínima", () => {
    const [day] = questsForDay({
      program: PROGRAM,
      weeks: [
        weekPlanBuilder(1, [
          weekItemBuilder("wake_on_time", { goal: 570, frequency: 6, days: [1, 2, 3, 4, 5, 6] }),
        ]),
      ],
      quests: [programQuestBuilder("wake_on_time")],
      date: dateIn(1, 1),
      energy: null,
    });

    expect(day).toMatchObject({ dayGoal: 570, minimalPhase: false });
  });

  it("a água da base universal também começa pela versão mínima de 0,25 L", () => {
    const [day] = questsForDay({
      program: PROGRAM,
      weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
      quests: [programQuestBuilder("water")],
      date: START,
      energy: null,
    });

    expect(day).toMatchObject({ dayGoal: 0.25, weekGoal: 2, minimalPhase: true });
  });

  it("revisão com 100% na semana 3 da quest ganha um dia e não aprova passo da meta", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 3, item: PUSH_UPS_WEEK, doneOffsets: [0, 3] }),
    );

    expect(reviewOf(result, "push_ups").outcome).toBe("advance");
    expect(nextItemOf(result, "push_ups")).toMatchObject({
      rampSteps: 0,
      goal: 10,
      frequency: 3,
      days: [0, 3, 5],
    });
  });

  it("flexões em 2× com 100% na semana 1 passam a 3× com a meta ainda mínima", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 1, item: PUSH_UPS_WEEK, doneOffsets: [0, 3] }),
    );
    const next = nextItemOf(result, "push_ups");

    expect(next).toMatchObject({ rampSteps: 0, goal: 10, frequency: 3, days: [0, 3, 5] });
    const [day] = questsForDay({
      program: PROGRAM,
      weeks: result.nextWeek ? [result.nextWeek] : [],
      quests: [programQuestBuilder("push_ups")],
      date: dateIn(2, 5),
      energy: null,
    });
    expect(day).toMatchObject({ dayGoal: 1, minimalPhase: true, frequency: 3 });
  });

  it("semana 2 com 75% não ganha dia", () => {
    const result = reviewWeek(
      reviewCase("push_ups", {
        weekNumber: 2,
        item: { goal: 10, frequency: 4, days: [0, 2, 4, 6] },
        doneOffsets: [0, 2, 4],
      }),
    );

    expect(reviewOf(result, "push_ups").outcome).toBe("hold");
    expect(nextItemOf(result, "push_ups")).toMatchObject({ rampSteps: 0, frequency: 4, days: [0, 2, 4, 6] });
  });

  it("semana 2 com 50% não ganha dia nem perde", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 2, item: PUSH_UPS_WEEK, doneOffsets: [0] }),
    );

    expect(reviewOf(result, "push_ups").outcome).toBe("hold");
    expect(nextItemOf(result, "push_ups")).toMatchObject({ frequency: 2, days: [0, 3] });
  });

  it("revisão com 100% na semana 4 da quest aprova o primeiro passo", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 4, item: PUSH_UPS_WEEK, doneOffsets: [0, 3] }),
    );

    expect(nextItemOf(result, "push_ups")).toMatchObject({
      rampSteps: 1,
      goal: 12,
      frequency: 3,
      days: [0, 3, 5],
    });
  });

  const pushUpsGoal: PlanGoal = { kind: "amount", unit: "count", start: 10, target: 30 };

  it("flexões no nível 2 com 4 passos pedem 20", () => {
    expect(goalAt(quest("push_ups"), pushUpsGoal, 4, 2)).toBe(20);
  });

  it("a meta arredonda para o lado do início: 1 passo de flexões no nível 2 pede 12", () => {
    expect(goalAt(quest("push_ups"), pushUpsGoal, 1, 2)).toBe(12);
  });

  it("a meta nunca passa do alvo", () => {
    expect(goalAt(quest("push_ups"), pushUpsGoal, 8, 2)).toBe(30);
    expect(goalAt(quest("push_ups"), pushUpsGoal, 20, 2)).toBe(30);
  });

  it("o nível de dose muda a semana em que a meta chega ao alvo", () => {
    expect(goalAt(quest("push_ups"), pushUpsGoal, 5, 4)).toBe(30);
    expect(goalAt(quest("push_ups"), pushUpsGoal, 5, 1)).toBe(21);
  });

  it("limite de games no nível 4 desce para 60 minutos em 5 passos", () => {
    const games = planGoal(quest("gaming_limit"), 4, plannerInputBuilder());

    expect(games).toMatchObject({ start: 99, target: 60 });
    expect(goalAt(quest("gaming_limit"), games, 1, 4)).toBe(92);
    expect(goalAt(quest("gaming_limit"), games, 5, 4)).toBe(60);
  });

  it("o limite de redes desce 15 minutos por passo em qualquer nível", () => {
    const social: PlanGoal = { kind: "amount", unit: "minutes", start: 240, target: 120 };

    for (const dose of [1, 2, 3, 4] as const) {
      expect(goalAt(quest("social_media"), social, 1, dose)).toBe(225);
      expect(goalAt(quest("social_media"), social, 8, dose)).toBe(120);
    }
  });

  it("acordar que começa às 09:30 fica às 07:15 depois de 9 passos (mantido do original)", () => {
    const wake: PlanGoal = { kind: "wake_time", start: 570, target: 435 };

    expect(goalAt(quest("wake_on_time"), wake, 1, 2)).toBe(555);
    expect(goalAt(quest("wake_on_time"), wake, 9, 2)).toBe(435);
  });

  it("o acordar para no alvo", () => {
    const wake: PlanGoal = { kind: "wake_time", start: 570, target: 480 };

    expect(goalAt(quest("wake_on_time"), wake, 20, 2)).toBe(480);
  });

  it("deitar à 01:30 com alvo 23:00 vai para 01:15 no primeiro passo e para às 23:00", () => {
    const bedtime: PlanGoal = { kind: "bedtime", start: 90, target: 1380 };

    expect(goalAt(quest("in_bed_on_time"), bedtime, 1, 2)).toBe(75);
    expect(goalAt(quest("in_bed_on_time"), bedtime, 10, 2)).toBe(1380);
    expect(goalAt(quest("in_bed_on_time"), bedtime, 30, 2)).toBe(1380);
  });

  it("a rampa tem tantos passos quanto a meta leva para chegar ao alvo", () => {
    expect(rampLength(quest("push_ups"), pushUpsGoal, 2)).toBe(8);
    expect(rampLength(quest("push_ups"), pushUpsGoal, 4)).toBe(5);
    expect(rampLength(quest("wake_on_time"), { kind: "wake_time", start: 570, target: 480 }, 2)).toBe(6);
    expect(rampLength(quest("wake_on_time"), { kind: "wake_time", start: 577, target: 480 }, 2)).toBe(7);
    expect(rampLength(quest("in_bed_on_time"), { kind: "bedtime", start: 90, target: 1380 }, 2)).toBe(10);
    expect(rampLength(quest("walk_run"), { kind: "steps", start: 8000, target: 10000 }, 2)).toBe(8);
  });

  it("meta que não anda tem rampa de 0 passos: Sem álcool, o Diário e passos já no alvo", () => {
    const journal = planGoal(quest("journal"), 2, plannerInputBuilder());

    expect(rampLength(quest("no_alcohol"), { kind: "yes_no" }, 2)).toBe(0);
    expect(rampLength(quest("journal"), journal, 2)).toBe(0);
    expect(rampLength(quest("walk_run"), { kind: "steps", start: 10000, target: 10000 }, 2)).toBe(0);
  });

  const pushUpsAtTarget: Partial<WeekItem> = { goal: 30, frequency: 4, days: [0, 2, 4, 6], rampSteps: 8 };

  it("o avanço para no fim da rampa: flexões no alvo com 100% ficam no passo 8 e em 30", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 9, item: pushUpsAtTarget, doneOffsets: [0, 2, 4, 6] }),
    );

    expect(reviewOf(result, "push_ups").outcome).toBe("advance");
    expect(nextItemOf(result, "push_ups")).toMatchObject({ rampSteps: 8, goal: 30, frequency: 4 });
  });

  it("no fim da rampa, uma semana abaixo de 50% já baixa a meta das flexões para 27", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 9, item: pushUpsAtTarget, doneOffsets: [] }),
    );

    expect(reviewOf(result, "push_ups").outcome).toBe("step_back");
    expect(nextItemOf(result, "push_ups")).toMatchObject({ rampSteps: 7, goal: 27, frequency: 3 });
  });

  const wakeAtTarget: ReviewCase = {
    weekNumber: 8,
    state: { goal: { kind: "wake_time", start: 570, target: 480 } },
    item: { goal: 480, frequency: 6, days: [1, 2, 3, 4, 5, 6], rampSteps: 6 },
  };

  it("o acordar no alvo das 08:00 com 100% fica no passo 6", () => {
    const result = reviewWeek(
      reviewCase("wake_on_time", { ...wakeAtTarget, doneOffsets: [1, 2, 3, 4, 5, 6] }),
    );

    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 6, goal: 480 });
  });

  it("no alvo das 08:00, uma semana abaixo de 50% devolve o acordar para 08:15", () => {
    const result = reviewWeek(reviewCase("wake_on_time", { ...wakeAtTarget, doneOffsets: [] }));

    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 5, goal: 495 });
  });

  it("revisão com 100% na semana 1 já adianta o acordar", () => {
    const result = reviewWeek(
      reviewCase("wake_on_time", {
        item: { goal: 570, frequency: 6, days: [1, 2, 3, 4, 5, 6] },
        doneOffsets: [1, 2, 3, 4, 5, 6],
      }),
    );

    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 1, goal: 555, frequency: 6 });
  });

  it("o Diário fica em 3 linhas com qualquer número de passos", () => {
    const journal = planGoal(quest("journal"), 2, plannerInputBuilder());

    expect(goalAt(quest("journal"), journal, 0, 2)).toBe(3);
    expect(goalAt(quest("journal"), journal, 8, 2)).toBe(3);
  });

  it("3 gratidões continuam 3", () => {
    const gratitude = planGoal(quest("gratitude"), 2, plannerInputBuilder());

    expect(goalAt(quest("gratitude"), gratitude, 5, 2)).toBe(3);
  });

  it("quest sim/não não tem meta numérica", () => {
    expect(goalAt(quest("no_alcohol"), { kind: "yes_no" }, 3, 2)).toBeNull();
  });

  it("Sem álcool sobe de 3× para 4× no primeiro passo aprovado (mantido do original)", () => {
    expect(nextFrequency(quest("no_alcohol"), 3, 7, 1)).toBe(4);

    const result = reviewWeek(
      reviewCase("no_alcohol", {
        weekNumber: 4,
        item: { frequency: 3, days: [0, 2, 4] },
        doneOffsets: [0, 2, 4],
      }),
    );
    expect(nextItemOf(result, "no_alcohol")).toMatchObject({ frequency: 4, days: [0, 2, 4, 5] });
  });

  it("Sem álcool ganha um dia na semana 3 da quest", () => {
    const result = reviewWeek(
      reviewCase("no_alcohol", {
        weekNumber: 3,
        item: { frequency: 3, days: [0, 2, 4] },
        doneOffsets: [0, 2, 4],
      }),
    );

    expect(nextItemOf(result, "no_alcohol")).toMatchObject({ frequency: 4, days: [0, 2, 4, 5] });
  });

  it("Sem álcool em 3× aprovada na semana 1 passa a 4× na semana 2", () => {
    const result = reviewWeek(
      reviewCase("no_alcohol", {
        weekNumber: 1,
        item: { frequency: 3, days: [0, 2, 4] },
        doneOffsets: [0, 2, 4],
      }),
    );

    expect(result.nextWeek?.weekNumber).toBe(2);
    expect(nextItemOf(result, "no_alcohol")).toMatchObject({ frequency: 4, days: [0, 2, 4, 5] });
  });

  it("a frequência para no alvo do catálogo", () => {
    expect(nextFrequency(quest("push_ups"), 4, 7, 1)).toBe(4);
  });

  it("bloco de foco não passa de 5×", () => {
    expect(nextFrequency(quest("focus_block"), 5, 5, 1)).toBe(5);
  });

  it("a base universal e os horários de sono não ganham nem perdem dias", () => {
    expect(nextFrequency(quest("water"), 7, 7, -1)).toBe(7);
    expect(nextFrequency(quest("social_media"), 7, 7, -1)).toBe(7);
    expect(nextFrequency(quest("wake_on_time"), 6, 6, -1)).toBe(6);
    expect(nextFrequency(quest("in_bed_on_time"), 7, 7, -1)).toBe(7);
  });

  it("a água com menos de 50% recua o passo e continua todos os dias", () => {
    const result = reviewWeek(
      reviewCase("water", { weekNumber: 5, item: { rampSteps: 2 }, doneOffsets: [0] }),
    );

    expect(nextItemOf(result, "water")).toMatchObject({ rampSteps: 1, frequency: 7, days: ALL_DAYS });
  });

  it("o dia novo não tira nenhum dos dias antigos", () => {
    const days = addWeekDay([0, 3], ALL_DAYS);

    expect(days).toEqual(expect.arrayContaining([0, 3]));
    expect(days).toHaveLength(3);
  });

  it("flexões nos dias 0 e 3 ganham o dia 5", () => {
    expect(addWeekDay([0, 3], ALL_DAYS)).toEqual([0, 3, 5]);
  });

  it("quest nos dias 0, 2 e 4 ganha o dia 5", () => {
    expect(addWeekDay([0, 2, 4], ALL_DAYS)).toEqual([0, 2, 4, 5]);
  });

  it("o dia novo só sai dos dias disponíveis", () => {
    expect(addWeekDay([0, 2, 4], [0, 1, 2, 3, 4])).toEqual([0, 1, 2, 4]);
    expect(addWeekDay([0, 1, 2, 3, 4], [0, 1, 2, 3, 4])).toEqual([0, 1, 2, 3, 4]);
  });

  it("recuo tira um dia e mantém os outros", () => {
    expect(removeWeekDay([0, 3, 5])).toEqual([0, 3]);
  });

  it("no empate do recuo sai o dia mais tarde", () => {
    expect(removeWeekDay([0, 3])).toEqual([0]);
  });

  it("quest de 1× não perde o último dia", () => {
    expect(removeWeekDay([2])).toEqual([2]);

    const result = reviewWeek(reviewCase("sit_ups", { weekNumber: 5, item: { frequency: 1, days: [0] } }));
    expect(nextItemOf(result, "sit_ups")).toMatchObject({ frequency: 1, days: [0] });
  });

  it("Ajustar o ambiente não aparece na semana 2", () => {
    const result = reviewWeek(
      reviewCase("environment", { item: { frequency: 1, days: [0] }, doneOffsets: [0] }),
    );

    expect(reviewOf(result, "environment").outcome).toBe("finished");
    expect(result.statusChanges).toEqual([
      { questId: "environment", status: "finished", date: "2026-11-15" },
    ]);
    expect(result.nextWeek?.items).toEqual([]);
    expect(result.xp.filter((entry) => entry.kind === "graduation")).toEqual([]);
  });
});

describe("revisão semanal (R100 a R114)", () => {
  it("quest fixa feita fora do dia agendado não conta", () => {
    const result = reviewWeek(reviewCase("push_ups", { item: PUSH_UPS_WEEK, doneOffsets: [0, 1] }));

    expect(reviewOf(result, "push_ups")).toMatchObject({ done: 1, scheduled: 2, rate: 0.5 });
  });

  it("quest flexível de 3× feita em 3 dias quaisquer dá 100%", () => {
    const result = reviewWeek(
      reviewCase("stretching", {
        item: { frequency: 3, days: [0, 2, 4], flexible: true },
        doneOffsets: [1, 3, 6],
      }),
    );

    expect(reviewOf(result, "stretching")).toMatchObject({ done: 3, scheduled: 3, rate: 1 });
  });

  it("quest flexível feita 5 vezes conta 3 de 3", () => {
    const result = reviewWeek(
      reviewCase("stretching", {
        item: { frequency: 3, days: [0, 2, 4], flexible: true },
        doneOffsets: [0, 1, 2, 3, 4],
      }),
    );

    expect(reviewOf(result, "stretching")).toMatchObject({ done: 3, scheduled: 3 });
  });

  it("dias depois do Dia 66 não são agendados e a quest sem ocorrência mantém", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 10, item: { ...PUSH_UPS_WEEK, days: [4, 5] } }),
    );

    expect(reviewOf(result, "push_ups")).toMatchObject({
      done: 0,
      scheduled: 0,
      rate: null,
      outcome: "hold",
    });
  });

  const graduationCase = (review: ReviewCase) =>
    reviewWeek(
      reviewCase("push_ups", { weekNumber: 5, item: PUSH_UPS_WEEK, doneOffsets: [0, 3], ...review }),
    );

  it("nota 8 por 2 semanas com 80% gradua", () => {
    const result = graduationCase({
      item: { goal: 12, frequency: 5, days: [0, 1, 2, 3, 4] },
      doneOffsets: [0, 1, 2, 3],
      notes: { automaticity: 8, liking: null },
      previous: { done: 4, scheduled: 5, automaticity: 8, liking: null },
    });

    expect(reviewOf(result, "push_ups").outcome).toBe("graduate");
    expect(result.statusChanges).toEqual([{ questId: "push_ups", status: "graduated", date: "2026-12-13" }]);
    expect(nextItemOf(result, "push_ups")).toBeUndefined();
  });

  it("nota 8 só nesta semana não gradua", () => {
    const result = graduationCase({
      notes: { automaticity: 8, liking: null },
      previous: { done: 2, scheduled: 2, automaticity: 7, liking: null },
    });

    expect(reviewOf(result, "push_ups").outcome).toBe("advance");
    expect(result.statusChanges).toEqual([]);
  });

  it("nota 8 sem a revisão da semana anterior não gradua", () => {
    const result = graduationCase({ notes: { automaticity: 10, liking: null } });

    expect(reviewOf(result, "push_ups").outcome).toBe("advance");
  });

  it("nota 9 por 2 semanas com 79% na semana anterior não gradua", () => {
    const result = graduationCase({
      notes: { automaticity: 9, liking: null },
      previous: { done: 79, scheduled: 100, automaticity: 9, liking: null },
    });

    expect(reviewOf(result, "push_ups").outcome).toBe("advance");
  });

  it("nota 9 por 2 semanas com 50% nesta semana não gradua", () => {
    const result = graduationCase({
      doneOffsets: [0],
      notes: { automaticity: 9, liking: null },
      previous: { done: 2, scheduled: 2, automaticity: 9, liking: null },
    });

    expect(reviewOf(result, "push_ups").outcome).toBe("hold");
  });

  it("95% por 2 semanas avança e pede sugestão", () => {
    const result = graduationCase({
      previous: { done: 19, scheduled: 20, automaticity: null, liking: null },
    });

    expect(reviewOf(result, "push_ups")).toMatchObject({ outcome: "advance", suggestsNewQuest: true });
  });

  it("94% na semana anterior não pede sugestão", () => {
    const result = graduationCase({
      previous: { done: 94, scheduled: 100, automaticity: null, liking: null },
    });

    expect(reviewOf(result, "push_ups")).toMatchObject({ outcome: "advance", suggestsNewQuest: false });
  });

  it("semana com 80% avança", () => {
    const result = reviewWeek(
      reviewCase("reading", {
        weekNumber: 4,
        item: { goal: 5, frequency: 5, days: [0, 1, 2, 4, 5] },
        doneOffsets: [0, 1, 2, 4],
      }),
    );

    expect(reviewOf(result, "reading")).toMatchObject({ rate: 0.8, outcome: "advance" });
    expect(nextItemOf(result, "reading")).toMatchObject({ rampSteps: 1, goal: 6, frequency: 5 });
  });

  it("semana com 75% mantém a meta e a frequência", () => {
    const result = reviewWeek(
      reviewCase("push_ups", {
        weekNumber: 6,
        item: { goal: 15, frequency: 4, days: [0, 2, 4, 6], rampSteps: 2 },
        doneOffsets: [0, 2, 4],
      }),
    );

    expect(reviewOf(result, "push_ups").outcome).toBe("hold");
    expect(nextItemOf(result, "push_ups")).toMatchObject({
      rampSteps: 2,
      goal: 15,
      frequency: 4,
      days: [0, 2, 4, 6],
    });
  });

  it("semana com 50% mantém a meta", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 6, item: PUSH_UPS_WEEK, doneOffsets: [0] }),
    );

    expect(reviewOf(result, "push_ups").outcome).toBe("hold");
  });

  it("semana com 3 de 7 (43%) volta um passo e tira um dia", () => {
    const result = reviewWeek(
      reviewCase("morning_sunlight", { weekNumber: 6, item: { rampSteps: 2 }, doneOffsets: [0, 1, 2] }),
    );

    expect(reviewOf(result, "morning_sunlight").outcome).toBe("step_back");
    expect(nextItemOf(result, "morning_sunlight")).toMatchObject({
      rampSteps: 1,
      goal: 6,
      frequency: 6,
      days: [0, 1, 2, 3, 4, 5],
    });
  });

  it("passo 0 não fica negativo", () => {
    const result = reviewWeek(reviewCase("push_ups", { weekNumber: 6, item: PUSH_UPS_WEEK }));

    expect(nextItemOf(result, "push_ups")).toMatchObject({ rampSteps: 0, goal: 10, frequency: 1, days: [0] });
  });

  it("menos de 25% por 2 semanas recua e pergunta se quer pausar, trocar ou remover", () => {
    const result = reviewWeek(
      reviewCase("push_ups", {
        weekNumber: 6,
        item: PUSH_UPS_WEEK,
        previous: { done: 1, scheduled: 5, automaticity: null, liking: null },
      }),
    );

    expect(reviewOf(result, "push_ups")).toMatchObject({ outcome: "step_back", askToChange: true });
  });

  it("25% na semana anterior não pergunta", () => {
    const result = reviewWeek(
      reviewCase("push_ups", {
        weekNumber: 6,
        item: PUSH_UPS_WEEK,
        previous: { done: 1, scheduled: 4, automaticity: null, liking: null },
      }),
    );

    expect(reviewOf(result, "push_ups").askToChange).toBe(false);
  });

  const wakeWeek: ReviewCase = {
    item: { goal: 570, frequency: 6, days: [1, 2, 3, 4, 5, 6] },
    doneOffsets: [1, 2, 3, 4, 5, 6],
  };

  it("sono medido de 6,5 h segura o acordar mesmo com 100%", () => {
    const result = reviewWeek(reviewCase("wake_on_time", { ...wakeWeek, sleepHours: 6.5 }));

    expect(reviewOf(result, "wake_on_time")).toMatchObject({ outcome: "advance", sleepLimited: true });
    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 0, goal: 570 });
  });

  it("sono medido de 7 h deixa o acordar avançar", () => {
    const result = reviewWeek(reviewCase("wake_on_time", { ...wakeWeek, sleepHours: 7 }));

    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 1, goal: 555 });
  });

  it("sem dados de sono o acordar avança com 100%", () => {
    const result = reviewWeek(reviewCase("wake_on_time", { ...wakeWeek, sleepHours: null }));

    expect(reviewOf(result, "wake_on_time").sleepLimited).toBe(false);
    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 1, goal: 555 });
  });

  it.each([
    ["simulado", "simulated"],
    ["sem fonte", null],
  ] as const)("HS-R7: sono %s de 5 h não segura o acordar com 100%%", (_label, sleepSource) => {
    const result = reviewWeek(reviewCase("wake_on_time", { ...wakeWeek, sleepHours: 5, sleepSource }));

    expect(reviewOf(result, "wake_on_time")).toMatchObject({ outcome: "advance", sleepLimited: false });
    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 1, goal: 555 });
  });

  it("HS-R7: o mesmo sono de 5 h medido pelo Apple Health segura o acordar", () => {
    const result = reviewWeek(
      reviewCase("wake_on_time", { ...wakeWeek, sleepHours: 5, sleepSource: "appleHealth" }),
    );

    expect(reviewOf(result, "wake_on_time").sleepLimited).toBe(true);
  });

  it("o limite do sono não segura o recuo", () => {
    const result = reviewWeek(
      reviewCase("wake_on_time", {
        ...wakeWeek,
        item: { ...wakeWeek.item, rampSteps: 2 },
        doneOffsets: [],
        sleepHours: 5,
      }),
    );

    expect(nextItemOf(result, "wake_on_time")).toMatchObject({ rampSteps: 1, goal: 555 });
  });

  it("o limite do sono não segura quest que não é de sono", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 4, item: PUSH_UPS_WEEK, doneOffsets: [0, 3], sleepHours: 5 }),
    );

    expect(nextItemOf(result, "push_ups")?.rampSteps).toBe(1);
  });

  describe("HS-R8: sugestão e troca só oferecem Caminhar com passos medidos", () => {
    const bodyPlanner = (healthSource: HealthDataSource) =>
      plannerInputBuilder({
        profile: profileBuilder({
          focus: "body",
          pillars: { body: 10, mind: 60, rest: 60, fuel: 60, drive: 60, connection: 60, purpose: 60 },
        }),
        signals: signalsBuilder({ dailyMinutes: 300 }),
        baseline: baselineBuilder(),
        healthSource,
      });

    const dislikedPushUps = (healthSource: HealthDataSource) =>
      reviewWeek({
        ...reviewCase("push_ups", {
          weekNumber: 4,
          item: PUSH_UPS_WEEK,
          doneOffsets: [0, 3],
          notes: { automaticity: null, liking: 1 },
          previous: { done: 2, scheduled: 2, automaticity: null, liking: 1 },
        }),
        planner: bodyPlanner(healthSource),
      });

    const graduatingWeek = (healthSource: HealthDataSource) => {
      const planner = bodyPlanner(healthSource);
      const base = reviewInputBuilder({ planner });
      const week = weekPlanBuilder(3, base.week.items);
      return reviewWeek({
        ...base,
        week,
        completions: week.items.flatMap((item) => doneOn(item.questId, 3, item.days)),
        notes: { reading: { automaticity: 8, liking: null } },
        previous: { reading: { done: 5, scheduled: 5, automaticity: 9, liking: null } },
      });
    };

    it("com passos do Apple Health, Caminhar entra na troca e na sugestão", () => {
      expect(reviewOf(dislikedPushUps("appleHealth"), "push_ups").swapOptions).toContain("steps");
      expect(graduatingWeek("appleHealth").suggestion).toBe("steps");
    });

    it("com os mesmos passos simulados, Caminhar não entra na troca nem na sugestão", () => {
      expect(reviewOf(dislikedPushUps("simulated"), "push_ups").swapOptions).not.toContain("steps");
      expect(graduatingWeek("simulated").suggestion).not.toBe("steps");
    });

    describe("programa antigo que já tem Caminhar, com perfil de passos simulados", () => {
      const dislikedSteps = (healthSource: HealthDataSource) => {
        const input = {
          ...reviewCase("steps", {
            weekNumber: 4,
            doneOffsets: ALL_DAYS,
            notes: { automaticity: null, liking: 1 },
            previous: { done: 7, scheduled: 7, automaticity: null, liking: 1 },
          }),
          planner: bodyPlanner(healthSource),
        };
        return { input, result: reviewWeek(input) };
      };

      it("a revisão segue com a meta de Caminhar já gravada, igual à do perfil medido", () => {
        const simulated = dislikedSteps("simulated").result;
        const measured = dislikedSteps("appleHealth").result;

        expect(reviewOf(simulated, "steps").outcome).toBe("advance");
        expect(nextItemOf(simulated, "steps")).toEqual(nextItemOf(measured, "steps"));
      });

      it("gosto baixo em Caminhar oferece trocas do mesmo pilar, sem Caminhar", () => {
        const options = reviewOf(dislikedSteps("simulated").result, "steps").swapOptions;

        expect(options.length).toBeGreaterThan(0);
        expect(options).not.toContain("steps");
        expect(options.every((id) => quest(id).pillar === "body")).toBe(true);
      });

      it("trocar Caminhar por uma das opções tira Caminhar e põe a troca na semana seguinte", () => {
        const { input, result } = dislikedSteps("simulated");
        const to = reviewOf(result, "steps").swapOptions[0];
        if (to === undefined) throw new Error("expected a swap option");

        const applied = applyReviewChoices(input, result, {
          acceptSuggestion: false,
          swaps: [{ from: "steps", to }],
          pause: [],
          remove: [],
        });

        expect(applied.statusChanges).toContainEqual(
          expect.objectContaining({ questId: "steps", status: "removed" }),
        );
        expect(applied.addedQuests.map((added) => added.questId)).toEqual([to]);
        expect(applied.nextWeek?.items.map((item) => item.questId)).toEqual([to]);
      });
    });
  });

  it("gosto 2 por 2 semanas oferece alternativas do mesmo pilar", () => {
    const base = reviewInputBuilder();
    const result = reviewWeek({
      ...base,
      notes: { reading: { automaticity: null, liking: 2 } },
      previous: { reading: { done: 5, scheduled: 5, automaticity: null, liking: 1 } },
    });

    const options = reviewOf(result, "reading").swapOptions;
    expect(options).toEqual(["focus_block", "plan_day"]);
    expect(options.every((id) => quest(id).pillar === "drive")).toBe(true);
  });

  it("gosto 3 não oferece troca", () => {
    const base = reviewInputBuilder();
    const result = reviewWeek({
      ...base,
      notes: { reading: { automaticity: null, liking: 3 } },
      previous: { reading: { done: 5, scheduled: 5, automaticity: null, liking: 1 } },
    });

    expect(reviewOf(result, "reading").swapOptions).toEqual([]);
  });

  it("recusa automaticidade 11", () => {
    const error = thrown(() =>
      reviewWeek(reviewCase("push_ups", { notes: { automaticity: 11, liking: null } })),
    );

    expect(error).toBeInstanceOf(EngineError);
    expect(error).toMatchObject({ code: "INVALID_PROGRESS_INPUT", details: { field: "automaticity" } });
  });

  it("recusa gosto 2,5", () => {
    expect(
      thrown(() => reviewWeek(reviewCase("push_ups", { notes: { automaticity: null, liking: 2.5 } }))),
    ).toMatchObject({
      code: "INVALID_PROGRESS_INPUT",
      details: { field: "liking" },
    });
  });

  it("revisão sem notas avança a quest com 86% e não gradua", () => {
    const result = reviewWeek(
      reviewCase("breathing", {
        weekNumber: 5,
        doneOffsets: [0, 1, 2, 3, 4, 5],
        previous: { done: 7, scheduled: 7, automaticity: null, liking: null },
      }),
    );

    expect(reviewOf(result, "breathing")).toMatchObject({
      outcome: "advance",
      automaticity: null,
      liking: null,
    });
    expect(nextItemOf(result, "breathing")?.rampSteps).toBe(1);
    expect(result.statusChanges).toEqual([]);
  });

  describe("sugestão de quest nova", () => {
    const allDone = (week: WeekPlan): CompletionRecord[] =>
      week.items.flatMap((item) => doneOn(item.questId, week.weekNumber, item.days));

    const graduatingReading = (weekNumber: number, overrides: Partial<WeekReviewInput> = {}) => {
      const base = reviewInputBuilder(overrides);
      const week = weekPlanBuilder(weekNumber, base.week.items);
      return reviewWeek({
        ...base,
        week,
        completions: allDone(week),
        notes: { reading: { automaticity: 8, liking: null } },
        previous: { reading: { done: 5, scheduled: 5, automaticity: 9, liking: null } },
      });
    };

    it("graduação na semana 3 abre sugestão para a semana 4", () => {
      const result = graduatingReading(3);

      expect(reviewOf(result, "reading").outcome).toBe("graduate");
      expect(result.suggestion).toBe("focus_block");
    });

    it("nenhuma sugestão na fundação", () => {
      expect(graduatingReading(1).suggestion).toBeNull();
      expect(graduatingReading(2).suggestion).toBeNull();
    });

    it("a revisão da semana 6 ainda sugere, porque a semana 7 começa no Dia 43", () => {
      expect(graduatingReading(6).suggestion).toBe("focus_block");
    });

    it("nenhuma sugestão na consolidação", () => {
      expect(graduatingReading(7).suggestion).toBeNull();
    });

    it("sem graduação nem 95% por 2 semanas não há sugestão", () => {
      const base = reviewInputBuilder();
      const week = weekPlanBuilder(4, base.week.items);

      expect(reviewWeek({ ...base, week, completions: allDone(week) }).suggestion).toBeNull();
    });

    it("terceira sugestão do programa não aparece", () => {
      const base = reviewInputBuilder();
      const accepted = (["study", "kindness"] as const).map((id) =>
        programQuestBuilder(id, { origin: "suggestion", status: "graduated", statusSince: "2026-12-06" }),
      );

      expect(graduatingReading(4, { quests: [...base.quests, ...accepted] }).suggestion).toBeNull();
    });

    it("a quest que entrou por troca não conta para o limite de 2 sugestões", () => {
      const base = reviewInputBuilder();
      const swapped = programQuestBuilder("study", {
        origin: "swap",
        status: "removed",
        statusSince: "2026-12-06",
      });
      const suggested = programQuestBuilder("kindness", {
        origin: "suggestion",
        status: "removed",
        statusSince: "2026-12-06",
      });

      expect(graduatingReading(4, { quests: [...base.quests, swapped, suggested] }).suggestion).toBe(
        "focus_block",
      );
    });

    const waterAndReading = (dailyMinutes: number) => {
      const planner = plannerInputBuilder({ signals: signalsBuilder({ dailyMinutes }) });
      const base = reviewInputBuilder({ planner });
      return graduatingReading(4, {
        planner,
        week: { ...base.week, items: base.week.items.filter((item) => item.questId !== "social_media") },
        quests: base.quests.filter((state) => state.questId !== "social_media"),
      });
    };

    it("a melhor candidata entra quando cabe no orçamento de S9", () => {
      expect(waterAndReading(30).suggestion).toBe("focus_block");
    });

    it("sugestão que estoura o orçamento de S9 dá lugar à seguinte", () => {
      expect(waterAndReading(29).suggestion).toBe("plan_day");
    });

    it("quest aceita começa na semana seguinte com a meta do nível de dose", () => {
      const planner = plannerInputBuilder();
      const input = reviewInputBuilder();
      const week = weekPlanBuilder(
        4,
        input.week.items.filter((item) => item.questId !== "social_media"),
      );
      const reviewInput: WeekReviewInput = {
        ...input,
        week,
        quests: input.quests.filter((state) => state.questId !== "social_media"),
        completions: allDone(week),
        notes: { reading: { automaticity: 8, liking: null } },
        previous: { reading: { done: 5, scheduled: 5, automaticity: 9, liking: null } },
      };
      const result = reviewWeek(reviewInput);

      const applied = applyReviewChoices(reviewInput, result, {
        acceptSuggestion: true,
        swaps: [],
        pause: [],
        remove: [],
      });

      expect(applied.addedQuests).toEqual([
        {
          questId: "focus_block",
          anchor: "wake_up",
          goal: planGoal(quest("focus_block"), 2, planner),
          substitute: null,
          startDate: "2026-12-07",
          status: "active",
          statusSince: null,
          origin: "suggestion",
        },
      ]);
      expect(applied.nextWeek?.items.map((item) => item.questId)).toEqual(["water", "focus_block"]);
      expect(nextItemOf(applied, "focus_block")).toEqual({
        questId: "focus_block",
        goal: 1,
        frequency: 5,
        days: [0, 1, 2, 3, 4],
        flexible: false,
        rampSteps: 0,
      });
    });

    describe("acordar no horário em Acordar", () => {
      const wakeEarlierProgram = (wakeAnchor: "wake_up" | "lunch") => {
        const planner = plannerInputBuilder({
          signals: signalsBuilder({
            sleepHelp: "wake_earlier",
            wakeTarget: "between_6_7",
            anchors: ["wake_up", "lunch"],
            dailyMinutes: 60,
          }),
        });
        const { program, quests } = planToProgram(
          composePlan(planner, [
            { questId: "water", step: "base", score: null },
            { questId: "wake_on_time", step: "sleep", score: null, anchor: wakeAnchor },
            { questId: "reading", step: "focus", score: null, anchor: "lunch" },
          ]),
        );
        const week = weekPlanBuilder(
          4,
          (["water", "wake_on_time", "reading"] as const).map((questId) => weekItemBuilder(questId)),
        );
        const input: WeekReviewInput = {
          ...reviewInputBuilder({ planner, program, quests }),
          week,
          completions: allDone(week),
          notes: { reading: { automaticity: 8, liking: null } },
          previous: { reading: { done: 5, scheduled: 5, automaticity: 9, liking: null } },
        };
        const result = reviewWeek(input);
        return applyReviewChoices(input, result, {
          acceptSuggestion: true,
          swaps: [],
          pause: [],
          remove: [],
        });
      };

      it("na revisão, a quest aceita não entra em Acordar quando o acordar já completa a âncora", () => {
        const applied = wakeEarlierProgram("wake_up");

        expect(applied.addedQuests.map(({ questId, anchor }) => `${questId}@${anchor}`)).toEqual([
          "plan_day@lunch",
        ]);
      });

      it("a revisão não move o acordar gravado fora de Acordar", () => {
        const applied = wakeEarlierProgram("lunch");

        expect(applied.addedQuests.map(({ questId, anchor }) => `${questId}@${anchor}`)).toEqual([
          "plan_day@wake_up",
        ]);
        expect(applied.statusChanges.map((change) => change.questId)).not.toContain("wake_on_time");
        expect(applied.nextWeek?.items.map((item) => item.questId)).toContain("wake_on_time");
      });
    });
  });

  describe("escolhas da revisão", () => {
    const lowLiking = (): WeekReviewInput => ({
      ...reviewInputBuilder(),
      notes: { reading: { automaticity: null, liking: 2 } },
      previous: { reading: { done: 5, scheduled: 5, automaticity: null, liking: 2 } },
    });
    const noChoices = { acceptSuggestion: false, swaps: [], pause: [], remove: [] };

    it("trocar a Leitura por uma alternativa remove a Leitura e não conta como quest nova", () => {
      const input = lowLiking();
      const result = reviewWeek(input);

      const applied = applyReviewChoices(input, result, {
        ...noChoices,
        swaps: [{ from: "reading", to: "plan_day" }],
      });

      expect(applied.statusChanges).toEqual([{ questId: "reading", status: "removed", date: "2026-11-15" }]);
      expect(applied.addedQuests).toEqual([
        expect.objectContaining({ questId: "plan_day", origin: "swap", startDate: "2026-11-16" }),
      ]);
      expect(applied.nextWeek?.items.map((item) => item.questId)).toEqual([
        "water",
        "social_media",
        "plan_day",
      ]);
    });

    it("recusa troca para quest fora das alternativas", () => {
      const input = lowLiking();
      const result = reviewWeek(input);

      expect(
        thrown(() =>
          applyReviewChoices(input, result, { ...noChoices, swaps: [{ from: "reading", to: "study" }] }),
        ),
      ).toMatchObject({ code: "INVALID_PROGRESS_INPUT", details: { field: "quest" } });
    });

    it("quest pausada não aparece na semana seguinte", () => {
      const input = reviewInputBuilder();
      const result = reviewWeek(input);

      const applied = applyReviewChoices(input, result, { ...noChoices, pause: ["reading"] });

      expect(applied.statusChanges).toEqual([{ questId: "reading", status: "paused", date: "2026-11-15" }]);
      expect(applied.nextWeek?.items.map((item) => item.questId)).toEqual(["water", "social_media"]);
      expect(applied.addedQuests).toEqual([]);
    });

    it("quest removida não aparece na semana seguinte", () => {
      const input = reviewInputBuilder();
      const applied = applyReviewChoices(input, reviewWeek(input), { ...noChoices, remove: ["water"] });

      expect(applied.statusChanges).toEqual([{ questId: "water", status: "removed", date: "2026-11-15" }]);
      expect(applied.nextWeek?.items.map((item) => item.questId)).toEqual(["social_media", "reading"]);
    });

    it("recusa aceitar sugestão quando a revisão não sugeriu nada", () => {
      const input = reviewInputBuilder();

      expect(
        thrown(() => applyReviewChoices(input, reviewWeek(input), { ...noChoices, acceptSuggestion: true })),
      ).toMatchObject({ code: "INVALID_PROGRESS_INPUT", details: { field: "quest" } });
    });

    it("recusa aceitar quest que já está no programa", () => {
      const input = reviewInputBuilder();
      const result = { ...reviewWeek(input), suggestion: "reading" as const };

      expect(
        thrown(() => applyReviewChoices(input, result, { ...noChoices, acceptSuggestion: true })),
      ).toMatchObject({
        code: "INVALID_PROGRESS_INPUT",
        details: { field: "quest" },
      });
    });

    it("recusa pausar quest que não está na revisão", () => {
      const input = reviewInputBuilder();

      expect(
        thrown(() => applyReviewChoices(input, reviewWeek(input), { ...noChoices, pause: ["study"] })),
      ).toMatchObject({
        code: "INVALID_PROGRESS_INPUT",
        details: { field: "quest" },
      });
    });
  });

  it("a semana 2 repete os dias da semana 1", () => {
    const base = reviewInputBuilder();
    const input = {
      ...base,
      completions: base.week.items.flatMap((item) => doneOn(item.questId, 1, item.days)),
    };
    const result = reviewWeek(input);

    expect(result.nextWeek).toMatchObject({ weekNumber: 2, startDate: "2026-11-16" });
    expect(result.nextWeek?.items.map(({ questId, days }) => ({ questId, days }))).toEqual(
      input.week.items.map(({ questId, days }) => ({ questId, days })),
    );
  });

  it("o mesmo input gera a mesma revisão", () => {
    const input: WeekReviewInput = {
      ...reviewInputBuilder(),
      notes: { reading: { automaticity: 8, liking: 2 } },
      previous: { reading: { done: 4, scheduled: 5, automaticity: 8, liking: 2 } },
    };

    expect(reviewWeek(input)).toEqual(reviewWeek(input));
  });

  it("a revisão da semana 10 não gera semana 11", () => {
    const result = reviewWeek(
      reviewCase("push_ups", { weekNumber: 10, item: PUSH_UPS_WEEK, doneOffsets: [0] }),
    );

    expect(result.nextWeek).toBeNull();
    expect(result.suggestion).toBeNull();
  });
});

describe("resgate (R116)", () => {
  const weeks = [weekPlanBuilder(1, [weekItemBuilder("push_ups", PUSH_UPS_WEEK)])];
  const rescue = (completions: CompletionRecord[], today: LocalDate) => {
    const state = programQuestBuilder("push_ups");
    return rescueStartsOn({ program: PROGRAM, weeks, quests: [state] }, completions, state, today);
  };

  it("duas faltas seguidas disparam o resgate", () => {
    expect(rescue([], "2026-11-16")).toBe(true);
  });

  it("uma falta não dispara", () => {
    expect(rescue(doneOn("push_ups", 1, [0]), "2026-11-16")).toBe(false);
  });

  it("a ocorrência de hoje não conta como falta", () => {
    expect(rescue([], dateIn(1, 3))).toBe(false);
  });

  it("dias sem a quest não contam como falta", () => {
    expect(rescue(doneOn("push_ups", 1, [3]), dateIn(2, 2))).toBe(false);
  });

  it("sem revisão, a semana seguinte repete os dias e as faltas continuam contando", () => {
    expect(rescue(doneOn("push_ups", 1, [0, 3]), dateIn(2, 4))).toBe(true);
  });

  it("sem revisão, uma falta no fim da semana 1 e outra no começo da semana 2 disparam o resgate", () => {
    expect(rescue(doneOn("push_ups", 1, [0]), dateIn(2, 3))).toBe(true);
  });
});

describe("dia (R129 e D52)", () => {
  const readingWeek = weekPlanBuilder(5, [
    weekItemBuilder("reading", { goal: 8, frequency: 5, days: [0, 1, 2, 4, 5] }),
  ]);
  const day = (
    energy: "low" | "normal" | "high" | null,
    date = dateIn(5, 0),
    state = programQuestBuilder("reading"),
  ) => questsForDay({ program: PROGRAM, weeks: [readingWeek], quests: [state], date, energy });

  it("energia baixa mostra a versão mínima de toda quest do dia", () => {
    expect(day("low")).toEqual([
      expect.objectContaining({ questId: "reading", dayGoal: 1, weekGoal: 8, minimalPhase: false }),
    ]);
  });

  it("sem check-in de energia o dia pede a meta da semana", () => {
    expect(day(null)).toEqual([expect.objectContaining({ dayGoal: 8 })]);
    expect(day("high")).toEqual([expect.objectContaining({ dayGoal: 8 })]);
  });

  it("no dia difícil, quest sem versão mínima na unidade mantém a meta da semana", () => {
    const [wake] = questsForDay({
      program: PROGRAM,
      weeks: [weekPlanBuilder(1, [weekItemBuilder("wake_on_time", { goal: 570, days: [1, 2, 3, 4, 5, 6] })])],
      quests: [programQuestBuilder("wake_on_time")],
      date: dateIn(1, 1),
      energy: "low",
    });

    expect(wake).toMatchObject({ dayGoal: 570, weekGoal: 570 });
  });

  it("o dia só tem as quests agendadas nele", () => {
    expect(day(null, dateIn(5, 3))).toEqual([]);
  });

  it("sem a revisão da semana anterior, o dia repete a última semana gravada", () => {
    expect(day(null, dateIn(6, 1))).toEqual([expect.objectContaining({ questId: "reading", weekGoal: 8 })]);
  });

  it("depois do Dia 66 o dia fica sem quests", () => {
    expect(day(null, "2027-01-18")).toEqual([]);
  });

  it("quest graduada sai do dia depois da graduação", () => {
    const graduated = programQuestBuilder("reading", { status: "graduated", statusSince: dateIn(5, 0) });

    expect(day(null, dateIn(5, 0), graduated)).toHaveLength(1);
    expect(day(null, dateIn(5, 1), graduated)).toEqual([]);
  });

  it("devolve a âncora da quest e a semana da quest", () => {
    expect(day(null)).toEqual([
      expect.objectContaining({ anchor: "wake_up", questWeek: 5, flexible: false }),
    ]);
  });
});

describe("caso trabalhado W2: rampa e revisão das flexões", () => {
  const W2_STATE = programQuestBuilder("push_ups");
  const firstWeek = weekPlanBuilder(1, [weekItemBuilder("push_ups", PUSH_UPS_WEEK)]);

  const review = (week: WeekPlan, doneOffsets: readonly number[]) => {
    const result = reviewWeek(
      reviewInputBuilder({
        program: PROGRAM,
        week,
        quests: [W2_STATE],
        completions: doneOn("push_ups", week.weekNumber, doneOffsets),
      }),
    );
    if (!result.nextWeek) throw new Error("no next week");
    return result.nextWeek;
  };
  const dayGoal = (weeks: readonly WeekPlan[], weekNumber: number) =>
    questsForDay({
      program: PROGRAM,
      weeks,
      quests: [W2_STATE],
      date: dateIn(weekNumber, 0),
      energy: null,
    })[0]?.dayGoal;

  it("pede 1 flexão nas semanas 1 a 3 enquanto ganha dias até 4×, 10 na semana 4, 12 na semana 5 e recua com 1 de 4", () => {
    expect(W2_STATE.goal).toEqual({ kind: "amount", unit: "count", start: 10, target: 30 });
    const weeks = [firstWeek];
    for (const weekNumber of [1, 2, 3]) {
      expect(dayGoal(weeks, weekNumber)).toBe(1);
      const current = weeks[weeks.length - 1];
      if (!current) throw new Error("no week");
      weeks.push(review(current, current.items[0]?.days ?? []));
    }
    expect(weeks[1]?.items[0]).toMatchObject({ goal: 10, frequency: 3, days: [0, 3, 5], rampSteps: 0 });
    expect(weeks[2]?.items[0]).toMatchObject({ goal: 10, frequency: 4, days: [0, 1, 3, 5], rampSteps: 0 });
    const week4 = weeks[3];
    expect(week4?.items[0]).toMatchObject({ goal: 10, frequency: 4, days: [0, 1, 3, 5], rampSteps: 0 });
    expect(dayGoal(weeks, 4)).toBe(10);

    const week5 = review(week4 as WeekPlan, [0, 1, 3, 5]);
    expect(week5.items[0]).toMatchObject({ goal: 12, frequency: 4, days: [0, 1, 3, 5], rampSteps: 1 });

    const week6 = review(week5, [0]);
    expect(week6.items[0]).toMatchObject({ goal: 10, frequency: 3, days: [0, 3, 5], rampSteps: 0 });
  });

  it("com 100% desde a semana 4, as flexões ficam em 25 na semana 10 e não chegam a 30 no Dia 66", () => {
    let week = weekPlanBuilder(4, [weekItemBuilder("push_ups", PUSH_UPS_WEEK)]);
    while (week.weekNumber < 10) week = review(week, week.items[0]?.days ?? []);

    expect(week.items[0]).toMatchObject({ goal: 25, frequency: 4, rampSteps: 6 });
  });
});

describe("entrada inválida (R131)", () => {
  const invalid = (field: string) => ({ code: "INVALID_PROGRESS_INPUT", details: { field } });

  it("recusa a data 2026-02-30", () => {
    expect(
      thrown(() =>
        questsForDay({ program: PROGRAM, weeks: [], quests: [], date: "2026-02-30", energy: null }),
      ),
    ).toMatchObject(invalid("date"));
  });

  it("recusa programa com início inválido", () => {
    expect(
      thrown(() =>
        questsForDay({
          program: { ...PROGRAM, startDate: "09/11/2026" },
          weeks: [],
          quests: [],
          date: START,
          energy: null,
        }),
      ),
    ).toMatchObject(invalid("date"));
  });

  it("recusa a semana 0", () => {
    expect(thrown(() => reviewWeek(reviewCase("push_ups", { weekNumber: 0 })))).toMatchObject(
      invalid("weekNumber"),
    );
  });

  it("recusa a semana 11", () => {
    expect(thrown(() => reviewWeek(reviewCase("push_ups", { weekNumber: 11 })))).toMatchObject(
      invalid("weekNumber"),
    );
  });

  it("recusa sono negativo", () => {
    expect(thrown(() => reviewWeek(reviewCase("push_ups", { sleepHours: -1 })))).toMatchObject(
      invalid("sleepHours"),
    );
  });

  it("recusa quest da semana sem estado no programa", () => {
    const input = reviewCase("push_ups");

    expect(thrown(() => reviewWeek({ ...input, quests: [] }))).toMatchObject(invalid("quest"));
  });

  it("recusa quest fora do catálogo", () => {
    const input = reviewCase("push_ups");
    const unknown = "teleport" as QuestId;

    expect(
      thrown(() =>
        reviewWeek({
          ...input,
          week: { ...input.week, items: [weekItemBuilder("push_ups", { questId: unknown })] },
          quests: [programQuestBuilder("push_ups", { questId: unknown })],
        }),
      ),
    ).toMatchObject(invalid("quest"));
  });
});

describe("determinismo do dia (R130)", () => {
  it("o mesmo input gera o mesmo dia", () => {
    const input = {
      program: PROGRAM,
      weeks: [weekPlanBuilder(1, [weekItemBuilder("water"), weekItemBuilder("push_ups", PUSH_UPS_WEEK)])],
      quests: [programQuestBuilder("water"), programQuestBuilder("push_ups")],
      date: START,
      energy: "low" as const,
    };

    expect(questsForDay(input)).toEqual(questsForDay(input));
  });
});

describe("antes do Dia 1 (R6)", () => {
  const SATURDAY_BEFORE = addDays(START, -2);
  const state = {
    program: PROGRAM,
    weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
    quests: [programQuestBuilder("water")],
  };

  it("faltam 2 dias no sábado para um início na segunda", () => {
    expect(daysUntilStart(PROGRAM, SATURDAY_BEFORE)).toBe(2);
  });

  it("no Dia 1 e depois dele não falta nenhum dia", () => {
    expect(daysUntilStart(PROGRAM, START)).toBe(0);
    expect(daysUntilStart(PROGRAM, addDays(START, 10))).toBe(0);
  });

  it("antes do Dia 1 o dia de hoje fica fora do programa e não aceita conclusão", () => {
    expect(dayAccess(PROGRAM, SATURDAY_BEFORE, SATURDAY_BEFORE)).toBe("outside");
    expect(dayAccess(PROGRAM, SATURDAY_BEFORE, START)).toBe("future");
    expect(thrown(() => requireEditableDay(PROGRAM, SATURDAY_BEFORE, SATURDAY_BEFORE))).toMatchObject({
      code: "INVALID_PROGRESS_INPUT",
      details: { field: "date" },
    });
  });

  it("antes do Dia 1 não há revisão pendente", () => {
    expect(pendingReview({ ...state, today: SATURDAY_BEFORE, lastReviewedWeek: null })).toBeNull();
  });

  it("antes do Dia 1 o streak geral é 0", () => {
    expect(overallStreak({ ...state, completions: [], today: SATURDAY_BEFORE })).toBe(0);
  });
});
