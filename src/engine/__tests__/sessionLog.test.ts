import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import {
  MINIMAL_COMPLETION_XP_DIVISOR,
  QUEST_XP,
  SESSION_LOG_DISTANCE_KM_MAX,
  SESSION_LOG_DISTANCE_KM_MIN,
  SESSION_LOG_MINUTES_MAX,
  SESSION_LOG_MINUTES_MIN,
  SESSION_LOG_SPEED_KMH_MAX,
  SESSION_LOG_SPEED_KMH_MIN,
} from "@/engine/constants";
import {
  isSessionEntryValid,
  isSessionFieldValid,
  planSessionLog,
  questsForDay,
  type SessionLogInput,
  sessionEntryDistanceKm,
  sessionGoalDistanceKm,
  sessionLogView,
  sessionMeetsGoal,
  weekStartDate,
} from "@/engine/progression";
import type {
  CompletionRecord,
  LocalDate,
  SessionEntry,
  SessionGoal,
  SessionPlanGoal,
  WeekItem,
} from "@/engine/types";
import { planCompletion } from "@/engine/xp";
import {
  programInfoBuilder,
  programQuestBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;

/** Standing still: 15 min at 4.5 km/h up to 30 min at 6.5 km/h. */
const STILL: SessionPlanGoal = {
  kind: "session",
  start: { minutes: 15, speedKmh: 4.5 },
  target: { minutes: 30, speedKmh: 6.5 },
};
const WEEK_4_GOAL: SessionGoal = { minutes: 15, speedKmh: 4.5 };
const MINIMAL_GOAL: SessionGoal = { minutes: 10, speedKmh: 4.5 };

const timeSpeed = (minutes: number, speedKmh: number): SessionEntry => ({
  kind: "time_speed",
  minutes,
  speedKmh,
});
const distance = (distanceKm: number): SessionEntry => ({ kind: "distance", distanceKm });

function dayIn(weekNumber: number): LocalDate {
  return weekStartDate(START, weekNumber);
}

function treadmillState(weekNumber: number, item: Partial<WeekItem> = {}) {
  return {
    program: PROGRAM,
    weeks: [
      weekPlanBuilder(weekNumber, [
        weekItemBuilder("treadmill", { goal: 15, days: [0, 2, 4], frequency: 3, ...item }),
      ]),
    ],
    quests: [programQuestBuilder("treadmill", { goal: STILL })],
  };
}

function logInput(overrides: Partial<SessionLogInput> = {}): SessionLogInput {
  return {
    ...treadmillState(4),
    questId: "treadmill",
    date: dayIn(4),
    today: dayIn(4),
    energy: null,
    completions: [],
    entry: distance(2),
    ...overrides,
  };
}

const doneOn = (date: LocalDate): CompletionRecord[] => [{ questId: "treadmill", date, minimal: false }];

function thrown(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  throw new Error("expected an error");
}

const invalid = (field: string) => ({ code: "INVALID_PROGRESS_INPUT", details: { field } });

describe("o registro conta pelo tempo ou pela distância (SL-R1)", () => {
  it("SL-R1: 2 km com meta de 15 min a 4,5 km/h conta", () => {
    expect(sessionMeetsGoal(WEEK_4_GOAL, distance(2))).toBe(true);
    expect(planSessionLog(logInput({ entry: distance(2) }))).toEqual({ kind: "complete" });
  });

  it("SL-R1: 15 min a 3,0 km/h conta pelo tempo", () => {
    expect(sessionMeetsGoal(WEEK_4_GOAL, timeSpeed(15, 3))).toBe(true);
  });

  it("SL-R1: 12 min a 6,0 km/h (1,2 km) conta pela distância", () => {
    expect(sessionEntryDistanceKm(timeSpeed(12, 6))).toBeCloseTo(1.2, 9);
    expect(sessionMeetsGoal(WEEK_4_GOAL, timeSpeed(12, 6))).toBe(true);
  });

  it("SL-R1: 12 min a 5,5 km/h (1,1 km em ponto flutuante) conta", () => {
    expect(sessionMeetsGoal(WEEK_4_GOAL, timeSpeed(12, 5.5))).toBe(true);
  });

  it("SL-R1: 12 min a 5,0 km/h (1,0 km) não conta", () => {
    expect(sessionMeetsGoal(WEEK_4_GOAL, timeSpeed(12, 5))).toBe(false);
  });

  it("SL-R1: 1,0 km só de distância não conta com meta de 15 min a 4,5 km/h", () => {
    expect(sessionMeetsGoal(WEEK_4_GOAL, distance(1))).toBe(false);
  });

  it("SL-R1: o registro só de distância não conta pelo tempo", () => {
    expect(sessionMeetsGoal({ minutes: 1, speedKmh: 30 }, distance(0.4))).toBe(false);
  });

  it("SL-R1: na versão mínima, 10 min contam a qualquer velocidade e 9 min a 4,5 km/h não", () => {
    expect(sessionMeetsGoal(MINIMAL_GOAL, timeSpeed(10, 1))).toBe(true);
    expect(sessionMeetsGoal(MINIMAL_GOAL, timeSpeed(9, 4.5))).toBe(false);
    expect(sessionMeetsGoal(MINIMAL_GOAL, timeSpeed(9, 5))).toBe(true);
  });
});

describe("a meta comparada é a do dia (SL-R2)", () => {
  it("SL-R2: semana 2, 10 min a 4,5 km/h conta", () => {
    const input = logInput({
      ...treadmillState(2),
      date: dayIn(2),
      today: dayIn(2),
      entry: timeSpeed(10, 4.5),
    });

    expect(planSessionLog(input)).toEqual({ kind: "complete" });
  });

  it("SL-R2: semanas 1 a 3, 0,75 km conta e 0,7 km não conta", () => {
    const week2 = { ...treadmillState(2), date: dayIn(2), today: dayIn(2) };

    expect(planSessionLog(logInput({ ...week2, entry: distance(0.75) }))).toEqual({ kind: "complete" });
    expect(planSessionLog(logInput({ ...week2, entry: distance(0.7) }))).toEqual({ kind: "set" });
  });

  it("SL-R2: dia difícil na semana 8 aceita 0,75 km com meta cheia de 30 min", () => {
    const week8 = { ...treadmillState(8, { goal: 30, rampSteps: 5 }), date: dayIn(8), today: dayIn(8) };
    const [normal] = questsForDay({ ...week8, energy: null });
    expect(normal?.session).toEqual({ minutes: 30, speedKmh: 5.1 });

    expect(planSessionLog(logInput({ ...week8, energy: "low", entry: distance(0.75) }))).toEqual({
      kind: "complete",
    });
    expect(planSessionLog(logInput({ ...week8, energy: null, entry: distance(0.75) }))).toEqual({
      kind: "set",
    });
  });
});

describe("distância da meta como a tela mostra (SL-R3)", () => {
  it("SL-R3: a distância comparada é a menor entre a exata e a arredondada a 0,1 km", () => {
    expect(sessionGoalDistanceKm(WEEK_4_GOAL)).toBeCloseTo(1.1, 9);
    expect(sessionGoalDistanceKm(MINIMAL_GOAL)).toBeCloseTo(0.75, 9);
  });

  it("SL-R3: 1,1 km conta com meta de 1,125 km", () => {
    expect(sessionMeetsGoal(WEEK_4_GOAL, distance(1.1))).toBe(true);
  });

  it("SL-R3: 0,75 km conta com meta de 0,75 km (a tela mostra 0,8)", () => {
    expect(sessionMeetsGoal(MINIMAL_GOAL, distance(0.75))).toBe(true);
  });

  it("SL-R3: 1,09 km não conta com meta de 1,125 km", () => {
    expect(sessionMeetsGoal(WEEK_4_GOAL, distance(1.09))).toBe(false);
  });
});

describe("faixas de digitação (SL-R4)", () => {
  it("SL-R4: os limites das faixas", () => {
    expect([SESSION_LOG_MINUTES_MIN, SESSION_LOG_MINUTES_MAX]).toEqual([1, 300]);
    expect([SESSION_LOG_SPEED_KMH_MIN, SESSION_LOG_SPEED_KMH_MAX]).toEqual([1, 25]);
    expect([SESSION_LOG_DISTANCE_KM_MIN, SESSION_LOG_DISTANCE_KM_MAX]).toEqual([0.1, 50]);
  });

  it("SL-R4: 0 min é inválido", () => {
    expect(isSessionFieldValid("minutes", 0)).toBe(false);
    expect(isSessionFieldValid("minutes", 1)).toBe(true);
    expect(isSessionFieldValid("minutes", 300)).toBe(true);
    expect(isSessionFieldValid("minutes", 301)).toBe(false);
  });

  it("SL-R4: minutos com casa decimal são inválidos", () => {
    expect(isSessionFieldValid("minutes", 12.5)).toBe(false);
  });

  it("SL-R4: 4,55 km/h é inválido", () => {
    expect(isSessionFieldValid("speedKmh", 4.55)).toBe(false);
    expect(isSessionFieldValid("speedKmh", 4.5)).toBe(true);
    expect(isSessionFieldValid("speedKmh", 0.9)).toBe(false);
    expect(isSessionFieldValid("speedKmh", 25)).toBe(true);
    expect(isSessionFieldValid("speedKmh", 25.1)).toBe(false);
  });

  it("SL-R4: 2,35 km é válido", () => {
    expect(isSessionFieldValid("distanceKm", 2.35)).toBe(true);
    expect(isSessionFieldValid("distanceKm", 0.1)).toBe(true);
    expect(isSessionFieldValid("distanceKm", 2.355)).toBe(false);
  });

  it("SL-R4: 50,01 km é inválido", () => {
    expect(isSessionFieldValid("distanceKm", 50)).toBe(true);
    expect(isSessionFieldValid("distanceKm", 50.01)).toBe(false);
    expect(isSessionFieldValid("distanceKm", 0.09)).toBe(false);
  });

  it("SL-R4: campo vazio ou não finito é inválido", () => {
    expect(isSessionFieldValid("minutes", null)).toBe(false);
    expect(isSessionFieldValid("speedKmh", Number.NaN)).toBe(false);
    expect(isSessionFieldValid("distanceKm", Number.POSITIVE_INFINITY)).toBe(false);
  });

  it("SL-R4: o registro de tempo e velocidade pede os dois campos válidos", () => {
    expect(isSessionEntryValid(timeSpeed(20, 6))).toBe(true);
    expect(isSessionEntryValid(timeSpeed(20, 30))).toBe(false);
    expect(isSessionEntryValid(timeSpeed(0, 6))).toBe(false);
    expect(isSessionEntryValid(distance(2))).toBe(true);
  });

  it("SL-R4: planSessionLog com registro inválido lança INVALID_PROGRESS_INPUT", () => {
    expect(thrown(() => planSessionLog(logInput({ entry: distance(60) })))).toMatchObject(invalid("session"));
  });
});

describe("salvar o registro (SL-R5)", () => {
  it("SL-R5: registro que conta conclui a quest a fazer", () => {
    expect(planSessionLog(logInput({ entry: distance(2) }))).toEqual({ kind: "complete" });
  });

  it("SL-R5: registro que conta numa quest feita só troca o registro", () => {
    expect(planSessionLog(logInput({ entry: distance(2), completions: doneOn(dayIn(4)) }))).toEqual({
      kind: "set",
    });
  });

  it("SL-R5: registro abaixo da meta numa quest a fazer só grava", () => {
    expect(planSessionLog(logInput({ entry: timeSpeed(5, 4.5) }))).toEqual({ kind: "set" });
  });

  it("SL-R5: registro abaixo da meta numa quest feita desfaz", () => {
    expect(planSessionLog(logInput({ entry: timeSpeed(5, 4.5), completions: doneOn(dayIn(4)) }))).toEqual({
      kind: "undo",
    });
  });

  it("SL-R5: a conclusão de outro dia não conta como feita", () => {
    expect(
      planSessionLog(logInput({ entry: distance(2), completions: doneOn(addDays(dayIn(4), -2)) })),
    ).toEqual({ kind: "complete" });
  });
});

describe("dia difícil (SL-R7)", () => {
  it("SL-R7: dia difícil, registro de 30 min conclui e planCompletion marca minimal", () => {
    const week8 = {
      ...treadmillState(8, { goal: 30, rampSteps: 5 }),
      date: dayIn(8),
      today: dayIn(8),
      energy: "low" as const,
    };

    expect(planSessionLog(logInput({ ...week8, entry: timeSpeed(30, 5.1) }))).toEqual({ kind: "complete" });
    const plan = planCompletion({
      ...week8,
      questId: "treadmill",
      completions: [],
      priorCompletions: 30,
      paidMilestones: [],
    });
    expect(plan.minimal).toBe(true);
    expect(plan.questXp.map(({ amount }) => amount)).toEqual([
      Math.floor(QUEST_XP / MINIMAL_COMPLETION_XP_DIVISOR),
    ]);
  });
});

describe("onde dá para registrar (SL-R8)", () => {
  it("SL-R8: ontem aceita o registro", () => {
    expect(planSessionLog(logInput({ today: addDays(dayIn(4), 1) }))).toEqual({ kind: "complete" });
  });

  it("SL-R8: anteontem lança o erro de dia não editável", () => {
    expect(thrown(() => planSessionLog(logInput({ today: addDays(dayIn(4), 2) })))).toMatchObject(
      invalid("date"),
    );
  });

  it("SL-R8: quest sem meta de sessão lança INVALID_PROGRESS_INPUT quest", () => {
    const water = {
      program: PROGRAM,
      weeks: [weekPlanBuilder(4, [weekItemBuilder("water", { goal: 2 })])],
      quests: [programQuestBuilder("water")],
    };

    expect(thrown(() => planSessionLog(logInput({ ...water, questId: "water" })))).toMatchObject(
      invalid("quest"),
    );
  });

  it("SL-R8: dia em que a esteira não está agendada lança INVALID_PROGRESS_INPUT quest", () => {
    const offDay = addDays(dayIn(4), 1);
    expect(thrown(() => planSessionLog(logInput({ date: offDay, today: offDay })))).toMatchObject(
      invalid("quest"),
    );
  });
});

describe("o registro na tela da quest", () => {
  const [dayQuest] = questsForDay({ ...treadmillState(4), date: dayIn(4), energy: null });
  const record = (date: LocalDate, entry: SessionEntry) => ({ questId: "treadmill" as const, date, entry });

  it("sem registro é null", () => {
    expect(sessionLogView(dayQuest ?? null, dayIn(4), [])).toBeNull();
  });

  it("registro de outro dia não aparece", () => {
    expect(
      sessionLogView(dayQuest ?? null, dayIn(4), [record(addDays(dayIn(4), -1), distance(2))]),
    ).toBeNull();
  });

  it("quest fora do dia ou sem meta de sessão é null", () => {
    expect(sessionLogView(null, dayIn(4), [record(dayIn(4), distance(2))])).toBeNull();
  });

  it("SL-R2: o mesmo registro de 0,8 km passa a contar quando a energia do dia vira baixa", () => {
    const week4 = { ...treadmillState(4), date: dayIn(4) };
    const [normal] = questsForDay({ ...week4, energy: null });
    const [difficult] = questsForDay({ ...week4, energy: "low" });
    const records = [record(dayIn(4), distance(0.8))];

    expect(sessionLogView(normal ?? null, dayIn(4), records)?.met).toBe(false);
    expect(sessionLogView(difficult ?? null, dayIn(4), records)?.met).toBe(true);
  });

  it("met e distância calculada", () => {
    expect(sessionLogView(dayQuest ?? null, dayIn(4), [record(dayIn(4), timeSpeed(20, 6))])).toEqual({
      entry: timeSpeed(20, 6),
      distanceKm: 2,
      met: true,
    });
    expect(sessionLogView(dayQuest ?? null, dayIn(4), [record(dayIn(4), distance(1))])).toEqual({
      entry: distance(1),
      distanceKm: 1,
      met: false,
    });
  });
});
