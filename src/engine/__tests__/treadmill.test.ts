import { describe, expect, it } from "vitest";
import { addDays } from "@/engine/calendar";
import { QUEST_CATALOG } from "@/engine/catalog";
import {
  TREADMILL_HIGH_BMI,
  TREADMILL_MINUTES_STEP,
  TREADMILL_SPEED_GAIN_KMH,
  TREADMILL_SPEED_STEP_KMH,
  TREADMILL_TARGET_MINUTES,
} from "@/engine/constants";
import { cycleSummary, questHistory } from "@/engine/insight";
import { planGoal, sessionDistanceKm, treadmillStart } from "@/engine/planner";
import {
  goalAt,
  goalDisplay,
  questsForDay,
  rampLength,
  reviewCards,
  reviewWeek,
  sameSession,
  sessionAt,
  type WeekReviewInput,
  weekSession,
  weekStartDate,
} from "@/engine/progression";
import type {
  CompletionRecord,
  DoseLevel,
  PlanGoal,
  Quest,
  QuestionnaireSignals,
  SessionPlanGoal,
  WeekItem,
} from "@/engine/types";
import {
  plannerInputBuilder,
  programInfoBuilder,
  programQuestBuilder,
  reviewInputBuilder,
  signalsBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const TREADMILL = QUEST_CATALOG.find((quest) => quest.id === "treadmill") as Quest;
const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;

/** Standing still: 15 min at 4.5 km/h up to 30 min at 6.5 km/h. */
const STILL: SessionPlanGoal = {
  kind: "session",
  start: { minutes: 15, speedKmh: 4.5 },
  target: { minutes: 30, speedKmh: 6.5 },
};
/** Regular training: 25 min at 7.5 km/h up to 30 min at 9.5 km/h. */
const REGULAR: SessionPlanGoal = {
  kind: "session",
  start: { minutes: 25, speedKmh: 7.5 },
  target: { minutes: 30, speedKmh: 9.5 },
};

function start(signals: Partial<QuestionnaireSignals>) {
  return treadmillStart(signalsBuilder(signals));
}

function goalFor(signals: Partial<QuestionnaireSignals>, dose: DoseLevel = 2): PlanGoal {
  return planGoal(TREADMILL, dose, plannerInputBuilder({ signals: signalsBuilder(signals) }));
}

function treadmillState(item: Partial<WeekItem>, weekNumber: number) {
  return {
    program: PROGRAM,
    weeks: [
      weekPlanBuilder(weekNumber, [weekItemBuilder("treadmill", { days: [0, 2, 4], frequency: 3, ...item })]),
    ],
    quests: [programQuestBuilder("treadmill", { goal: STILL })],
  };
}

function everyScheduledDay(weekNumber: number, days: readonly number[]): CompletionRecord[] {
  return days.map((offset) => ({
    questId: "treadmill",
    date: addDays(weekStartDate(START, weekNumber), offset),
    minimal: false,
  }));
}

function reviewInput(item: Partial<WeekItem>, weekNumber: number, done: readonly number[]): WeekReviewInput {
  const state = treadmillState(item, weekNumber);
  const [week] = state.weeks;
  if (!week) throw new Error("missing week");
  return reviewInputBuilder({
    program: PROGRAM,
    week,
    quests: state.quests,
    completions: everyScheduledDay(weekNumber, done),
  });
}

describe("ponto de partida da esteira", () => {
  it.each([
    ["still", { minutes: 15, speedKmh: 4.5 }],
    ["light_walks", { minutes: 20, speedKmh: 5 }],
    ["some_training", { minutes: 20, speedKmh: 6 }],
    ["regular_training", { minutes: 25, speedKmh: 7.5 }],
  ] as const)("MT-R8: atividade %s começa em %j", (recentActivity, expected) => {
    expect(start({ recentActivity })).toEqual(expected);
  });

  it("MT-R9: o limiar de peso alto para a altura é IMC 25", () => {
    expect(TREADMILL_HIGH_BMI).toBe(25);
  });

  it("MT-R9: treino regular com IMC 34,6 começa como parado", () => {
    expect(start({ recentActivity: "regular_training", heightCm: 170, weightKg: 100 })).toEqual({
      minutes: 15,
      speedKmh: 4.5,
    });
  });

  it("MT-R9: IMC 25,0 já conta como peso alto", () => {
    expect(start({ recentActivity: "some_training", heightCm: 200, weightKg: 100 })).toEqual({
      minutes: 15,
      speedKmh: 4.5,
    });
  });

  it("MT-R9: IMC 24,9 mantém a atividade", () => {
    expect(start({ recentActivity: "some_training", heightCm: 170, weightKg: 72 })).toEqual({
      minutes: 20,
      speedKmh: 6,
    });
  });

  it("MT-R9: só altura, sem peso, não conta", () => {
    expect(start({ recentActivity: "regular_training", heightCm: 150 })).toEqual({
      minutes: 25,
      speedKmh: 7.5,
    });
    expect(start({ recentActivity: "regular_training", weightKg: 150 })).toEqual({
      minutes: 25,
      speedKmh: 7.5,
    });
  });

  it("MT-R9: peso alto vale também quando a atividade vem de B2", () => {
    expect(start({ trainingDays: "days_4_plus", heightCm: 160, weightKg: 90 })).toEqual({
      minutes: 15,
      speedKmh: 4.5,
    });
  });

  it.each([
    ["days_0", { minutes: 15, speedKmh: 4.5 }],
    ["days_1", { minutes: 20, speedKmh: 5 }],
    ["days_2_3", { minutes: 20, speedKmh: 6 }],
    ["days_4_plus", { minutes: 25, speedKmh: 7.5 }],
  ] as const)("MT-R10: sem B8, B2 %s começa em %j", (trainingDays, expected) => {
    expect(start({ recentActivity: null, trainingDays })).toEqual(expected);
  });

  it("MT-R10: sem B8 e sem B2 começa como parado", () => {
    expect(start({ recentActivity: null, trainingDays: null })).toEqual({ minutes: 15, speedKmh: 4.5 });
  });

  it("MT-R10: B8 vale mais que B2", () => {
    expect(start({ recentActivity: "light_walks", trainingDays: "days_4_plus" })).toEqual({
      minutes: 20,
      speedKmh: 5,
    });
  });

  it("a meta do plano vai da partida a 30 min e partida + 2,0 km/h", () => {
    expect(goalFor({ recentActivity: "still" })).toEqual(STILL);
    expect(goalFor({ recentActivity: "regular_training" })).toEqual(REGULAR);
    expect(TREADMILL_TARGET_MINUTES).toBe(30);
    expect(TREADMILL_SPEED_GAIN_KMH).toBe(2);
  });

  it.each([1, 2, 3, 4] as const)("MT-R21: dose %i não muda a partida da esteira", (dose) => {
    expect(goalFor({ recentActivity: "some_training" }, dose)).toEqual(
      goalFor({ recentActivity: "some_training" }, 2),
    );
  });

  it("a meta da esteira aparece como sessão", () => {
    expect(goalDisplay(STILL)).toEqual({ kind: "session" });
  });
});

describe("rampa da esteira", () => {
  it("MT-R12: o tempo sobe 5 min por passo até 30, depois a velocidade sobe 0,3 km/h até +2,0", () => {
    const table = Array.from({ length: 12 }, (_, steps) => sessionAt(STILL, steps));

    expect(table).toEqual([
      { minutes: 15, speedKmh: 4.5 },
      { minutes: 20, speedKmh: 4.5 },
      { minutes: 25, speedKmh: 4.5 },
      { minutes: 30, speedKmh: 4.5 },
      { minutes: 30, speedKmh: 4.8 },
      { minutes: 30, speedKmh: 5.1 },
      { minutes: 30, speedKmh: 5.4 },
      { minutes: 30, speedKmh: 5.7 },
      { minutes: 30, speedKmh: 6 },
      { minutes: 30, speedKmh: 6.3 },
      { minutes: 30, speedKmh: 6.5 },
      { minutes: 30, speedKmh: 6.5 },
    ]);
    expect(TREADMILL_MINUTES_STEP).toBe(5);
    expect(TREADMILL_SPEED_STEP_KMH).toBe(0.3);
  });

  it("MT-R12: o último passo de velocidade para no teto, e a rampa tem 3 + 7 passos", () => {
    expect(rampLength(TREADMILL, STILL, 2)).toBe(10);
    expect(sessionAt(STILL, 10)).toEqual(STILL.target);
  });

  it("MT-R12: treino regular tem 1 passo de tempo e 7 de velocidade", () => {
    const speeds = Array.from({ length: 8 }, (_, steps) => sessionAt(REGULAR, steps + 1).speedKmh);

    expect(sessionAt(REGULAR, 1)).toEqual({ minutes: 30, speedKmh: 7.5 });
    expect(speeds).toEqual([7.5, 7.8, 8.1, 8.4, 8.7, 9, 9.3, 9.5]);
    expect(rampLength(TREADMILL, REGULAR, 2)).toBe(8);
  });

  it("a dose não muda a rampa da esteira", () => {
    for (const dose of [1, 2, 3, 4] as const) expect(rampLength(TREADMILL, STILL, dose)).toBe(10);
  });

  it("a meta da semana guarda os minutos do passo", () => {
    expect(goalAt(TREADMILL, STILL, 0, 2)).toBe(15);
    expect(goalAt(TREADMILL, STILL, 2, 2)).toBe(25);
    expect(goalAt(TREADMILL, STILL, 7, 2)).toBe(30);
  });

  it("partida já no alvo de tempo começa direto pela velocidade", () => {
    const atTime: SessionPlanGoal = {
      kind: "session",
      start: { minutes: 30, speedKmh: 5.4 },
      target: { minutes: 30, speedKmh: 6.5 },
    };

    expect(rampLength(TREADMILL, atTime, 2)).toBe(4);
    expect(sessionAt(atTime, 1)).toEqual({ minutes: 30, speedKmh: 5.7 });
    expect(sessionAt(atTime, 4)).toEqual({ minutes: 30, speedKmh: 6.5 });
  });

  it("MT-R14: 15 min a 4,5 km/h dão 1,125 km", () => {
    expect(sessionDistanceKm({ minutes: 15, speedKmh: 4.5 })).toBeCloseTo(1.125, 10);
    expect(sessionDistanceKm({ minutes: 10, speedKmh: 4.5 })).toBeCloseTo(0.75, 10);
    expect(sessionDistanceKm({ minutes: 30, speedKmh: 6 })).toBe(3);
  });

  it("weekSession: modo mínimo pede os minutos da versão mínima na velocidade de partida", () => {
    expect(weekSession(STILL, 6, true, 10)).toEqual({ minutes: 10, speedKmh: 4.5 });
    expect(weekSession(STILL, 6, false, 10)).toEqual({ minutes: 30, speedKmh: 5.4 });
    expect(weekSession(STILL, 6, true, null)).toEqual({ minutes: 30, speedKmh: 5.4 });
    expect(weekSession({ kind: "yes_no" }, 3, true, 10)).toBeNull();
  });

  it("sameSession compara tempo e velocidade", () => {
    expect(sameSession({ minutes: 30, speedKmh: 4.8 }, { minutes: 30, speedKmh: 4.8 })).toBe(true);
    expect(sameSession({ minutes: 30, speedKmh: 4.8 }, { minutes: 30, speedKmh: 5.1 })).toBe(false);
    expect(sameSession(null, null)).toBe(true);
    expect(sameSession(null, { minutes: 30, speedKmh: 4.8 })).toBe(false);
  });
});

describe("a sessão no dia", () => {
  const dayIn = (weekNumber: number) => addDays(weekStartDate(START, weekNumber), 0);

  it("MT-R11: parado nas semanas 1 a 3 pede 10 min a 4,5 km/h", () => {
    for (const weekNumber of [1, 2, 3]) {
      const [quest] = questsForDay({
        ...treadmillState({ goal: 15 }, weekNumber),
        date: dayIn(weekNumber),
        energy: null,
      });
      expect(quest, `week ${weekNumber}`).toMatchObject({
        minimalPhase: true,
        dayGoal: 10,
        session: { minutes: 10, speedKmh: 4.5 },
      });
    }
  });

  it("MT-R11: a semana 4 pede 15 min a 4,5 km/h", () => {
    const [quest] = questsForDay({ ...treadmillState({ goal: 15 }, 4), date: dayIn(4), energy: null });

    expect(quest).toMatchObject({
      minimalPhase: false,
      dayGoal: 15,
      session: { minutes: 15, speedKmh: 4.5 },
    });
  });

  it("MT-R11: dia difícil na semana 8 pede 10 min na velocidade de partida", () => {
    const state = treadmillState({ goal: 30, rampSteps: 5 }, 8);
    const [normal] = questsForDay({ ...state, date: dayIn(8), energy: null });
    const [difficult] = questsForDay({ ...state, date: dayIn(8), energy: "low" });

    expect(normal?.session).toEqual({ minutes: 30, speedKmh: 5.1 });
    expect(difficult).toMatchObject({
      difficultMinimal: true,
      dayGoal: 10,
      session: { minutes: 10, speedKmh: 4.5 },
    });
  });

  it("quests sem meta de sessão ficam com session null", () => {
    const [water] = questsForDay({
      program: PROGRAM,
      weeks: [weekPlanBuilder(1, [weekItemBuilder("water")])],
      quests: [programQuestBuilder("water")],
      date: START,
      energy: null,
    });

    expect(water?.session).toBeNull();
  });

  it("o histórico da quest mostra a sessão de cada semana", () => {
    const history = questHistory({
      program: PROGRAM,
      weeks: [
        weekPlanBuilder(1, [weekItemBuilder("treadmill", { goal: 15, days: [0, 2, 4], frequency: 3 })]),
        weekPlanBuilder(5, [
          weekItemBuilder("treadmill", { goal: 30, days: [0, 2, 4], frequency: 3, rampSteps: 4 }),
        ]),
      ],
      quests: [programQuestBuilder("treadmill", { goal: STILL })],
      completions: [],
      today: addDays(weekStartDate(START, 5), 1),
      questId: "treadmill",
    });

    expect(history.weeks.map((week) => week.session)).toEqual([
      { minutes: 10, speedKmh: 4.5 },
      { minutes: 10, speedKmh: 4.5 },
      { minutes: 10, speedKmh: 4.5 },
      { minutes: 15, speedKmh: 4.5 },
      { minutes: 30, speedKmh: 4.8 },
    ]);
  });
});

describe("revisão semanal da esteira", () => {
  const DAYS = [0, 2, 4];

  it("MT-R12: semana 4 aprovada leva a 20 min a 4,5 km/h", () => {
    const input = reviewInput({ goal: 15, rampSteps: 0, days: DAYS }, 4, DAYS);
    const next = reviewWeek(input).nextWeek?.items.find((item) => item.questId === "treadmill");

    expect(next).toMatchObject({ goal: 20, rampSteps: 1 });
    expect(next && sessionAt(STILL, next.rampSteps)).toEqual({ minutes: 20, speedKmh: 4.5 });
  });

  it("MT-R13: semana com 40% na fase de velocidade volta para 30 min a 4,8 km/h", () => {
    const fiveDays = [0, 1, 2, 3, 4];
    const input = reviewInput({ goal: 30, rampSteps: 5, days: fiveDays, frequency: 5 }, 6, [0, 2]);
    const result = reviewWeek(input);
    const next = result.nextWeek?.items.find((item) => item.questId === "treadmill");

    expect(result.quests[0]?.outcome).toBe("step_back");
    expect(next).toMatchObject({ goal: 30, rampSteps: 4 });
    expect(next && sessionAt(STILL, next.rampSteps)).toEqual({ minutes: 30, speedKmh: 4.8 });
  });

  it("MT-R13: semana abaixo de 50% na fase de tempo tira 5 min", () => {
    const fiveDays = [0, 1, 2, 3, 4];
    const input = reviewInput({ goal: 25, rampSteps: 2, days: fiveDays, frequency: 5 }, 6, [0]);
    const next = reviewWeek(input).nextWeek?.items.find((item) => item.questId === "treadmill");

    expect(next).toMatchObject({ goal: 20, rampSteps: 1 });
  });

  it("goalRaised na fase de velocidade é verdadeiro com os mesmos 30 min", () => {
    const input = reviewInput({ goal: 30, rampSteps: 3, days: DAYS }, 6, DAYS);
    const [card] = reviewCards(input, reviewWeek(input));

    expect(card).toMatchObject({
      outcome: "advance",
      goalRaised: true,
      advanceHold: null,
      current: { goal: 30, session: { minutes: 30, speedKmh: 4.5 } },
      next: { goal: 30, session: { minutes: 30, speedKmh: 4.8 } },
    });
  });

  it("advanceHold é at_target quando a esteira já está no teto e não ganha dia", () => {
    const input = reviewInput({ goal: 30, rampSteps: 10, days: [0, 1, 2, 3], frequency: 4 }, 7, [0, 1, 2, 3]);
    const [card] = reviewCards(input, reviewWeek(input));

    expect(card).toMatchObject({ outcome: "advance", goalRaised: false, advanceHold: "at_target" });
  });

  it("na fase mínima o card mostra a sessão mínima nas duas semanas", () => {
    const input = reviewInput({ goal: 15, rampSteps: 0, days: DAYS }, 1, DAYS);
    const [card] = reviewCards(input, reviewWeek(input));

    expect(card?.current.session).toEqual({ minutes: 10, speedKmh: 4.5 });
    expect(card?.next?.session).toEqual({ minutes: 10, speedKmh: 4.5 });
  });
});

describe("fim do ciclo", () => {
  it("a esteira leva a sessão da última semana em vigor", () => {
    const summary = cycleSummary({
      program: PROGRAM,
      weeks: [
        weekPlanBuilder(10, [
          weekItemBuilder("treadmill", { goal: 30, frequency: 3, days: [0, 2, 4], rampSteps: 6 }),
        ]),
      ],
      quests: [programQuestBuilder("treadmill", { goal: STILL })],
      completions: [],
      today: PROGRAM.endDate,
      totalXp: 0,
      commitmentSigned: false,
    });

    expect(summary.inProgress).toEqual([
      {
        questId: "treadmill",
        goalDisplay: { kind: "session" },
        goal: 30,
        session: { minutes: 30, speedKmh: 5.4 },
        frequency: 3,
      },
    ]);
  });
});
