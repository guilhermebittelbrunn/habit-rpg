import { describe, expect, it } from "vitest";
import { addDays, weekdayOf } from "@/engine/calendar";
import { DAYS_PER_WEEK, PROGRAM_DAYS, START_DATE_MAX_DAYS_AHEAD, WORKING_WEEKDAYS } from "@/engine/constants";
import { attributeInsight } from "@/engine/insight";
import {
  clampStartDate,
  composePlan,
  journeySummary,
  plannedWeekItem,
  startDateOptions,
  weekOneDays,
} from "@/engine/planner";
import type { LocalDate, QuestId, QuestSelection } from "@/engine/types";
import { plannerInputBuilder, planToProgram, profileBuilder, signalsBuilder } from "./fixtures/builders";

const TODAY = "2026-11-11";
const SATURDAY = "2026-11-14";
const MONDAY = "2026-11-16";
const DAY1 = profileBuilder().day1Attributes;

const SELECTION: readonly QuestSelection[] = [
  { questId: "water", step: "base", score: null },
  { questId: "wake_on_time", step: "sleep", score: null },
  { questId: "focus_block", step: "focus", score: null },
];

function summaryFrom(startDate: LocalDate) {
  return journeySummary({
    planner: plannerInputBuilder({
      signals: signalsBuilder({ wakeTarget: "between_7_8", sleepHelp: "sleep_more" }),
      healthSource: "appleHealth",
      medianWakeTime: "09:30",
      startDate,
    }),
    selection: SELECTION,
    day1: DAY1,
  });
}

function scheduledDates(startDate: LocalDate, questId: QuestId): LocalDate[] {
  const quest = summaryFrom(startDate).plan.quests.find((planned) => planned.questId === questId);
  if (!quest) throw new Error(`missing ${questId}`);
  return weekOneDays(startDate, quest.days)
    .filter((day) => day.scheduled)
    .map((day) => day.date);
}

describe("janela da data de início (R1)", () => {
  it("oferece 15 dias de início, de hoje até 14 dias à frente", () => {
    const options = startDateOptions(TODAY);

    expect(options).toHaveLength(START_DATE_MAX_DAYS_AHEAD + 1);
    expect(options[0]).toBe(TODAY);
    expect(options[options.length - 1]).toBe("2026-11-25");
    expect(options).toEqual([...options].sort());
  });

  it("ajusta para hoje um início que ficou no passado", () => {
    expect(clampStartDate(TODAY, "2026-11-10")).toBe(TODAY);
  });

  it("ajusta para o 14º dia um início além do limite", () => {
    expect(clampStartDate(TODAY, "2026-11-26")).toBe("2026-11-25");
  });

  it("mantém um início dentro da janela", () => {
    expect(clampStartDate(TODAY, TODAY)).toBe(TODAY);
    expect(clampStartDate(TODAY, MONDAY)).toBe(MONDAY);
    expect(clampStartDate(TODAY, "2026-11-25")).toBe("2026-11-25");
  });
});

describe("Dia 66 do resumo (R2)", () => {
  it("com início na segunda 2026-11-16, o Dia 66 é a quarta 2027-01-20", () => {
    const summary = summaryFrom(MONDAY);

    expect(summary.startDate).toBe(MONDAY);
    expect(summary.endDate).toBe("2027-01-20");
    expect(summary.plan.startDate).toBe(MONDAY);
  });

  it("com início hoje, 2026-11-11, o Dia 66 é 2027-01-15", () => {
    expect(summaryFrom(TODAY).endDate).toBe("2027-01-15");
  });
});

describe("semana 1 do resumo (R3 e R4)", () => {
  it("o bloco de foco muda de dias quando o início passa de segunda para sábado e só cai em dias úteis", () => {
    const fromMonday = scheduledDates(MONDAY, "focus_block");
    const fromSaturday = scheduledDates(SATURDAY, "focus_block");

    expect(fromMonday).toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]);
    expect(fromSaturday).toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]);
    const offsetsFrom = (startDate: LocalDate) =>
      summaryFrom(startDate).plan.quests.find((quest) => quest.questId === "focus_block")?.days;
    expect(offsetsFrom(MONDAY)).toEqual([0, 1, 2, 3, 4]);
    expect(offsetsFrom(SATURDAY)).toEqual([2, 3, 4, 5, 6]);
    expect([...fromMonday, ...fromSaturday].every((date) => WORKING_WEEKDAYS.includes(weekdayOf(date)))).toBe(
      true,
    );
  });

  it("as 7 datas da semana 1 começam no Dia 1", () => {
    const quest = summaryFrom(SATURDAY).plan.quests[0];
    if (!quest) throw new Error("empty plan");

    expect(weekOneDays(SATURDAY, quest.days).map((day) => day.date)).toEqual(
      Array.from({ length: DAYS_PER_WEEK }, (_, offset) => addDays(SATURDAY, offset)),
    );
  });

  it("na semana 1 do resumo, acordar não está marcado no Dia 1", () => {
    expect(scheduledDates(SATURDAY, "wake_on_time")).not.toContain(SATURDAY);
    expect(scheduledDates(TODAY, "wake_on_time")).not.toContain(TODAY);
  });
});

describe("projeção do Dia 66 no resumo (R5)", () => {
  it("a projeção do resumo é a mesma que o Insight mostra no Dia 1 do programa gravado", () => {
    const summary = summaryFrom(SATURDAY);
    const { program, quests, week } = planToProgram(summary.plan);
    const insight = attributeInsight({
      program,
      weeks: [week],
      quests,
      completions: [],
      today: SATURDAY,
      day1: DAY1,
    });

    expect(summary.day1).toEqual(DAY1);
    expect(summary.projection).toEqual(insight.projection);
  });

  it("a projeção soma um ponto por dia agendado de cada atributo da quest até o Dia 66", () => {
    const planner = plannerInputBuilder({ startDate: MONDAY });
    const selection: QuestSelection[] = [{ questId: "water", step: "base", score: null }];
    const summary = journeySummary({ planner, selection, day1: DAY1 });
    const water = summary.plan.quests[0];
    if (!water) throw new Error("empty plan");
    const scheduled = Array.from({ length: PROGRAM_DAYS }, (_, index) => index % DAYS_PER_WEEK).filter(
      (offset) => water.days.includes(offset),
    ).length;

    expect(summary.projection).toEqual({ ...DAY1, CON: DAY1.CON + scheduled, STR: DAY1.STR + scheduled });
  });
});

describe("item da semana 1", () => {
  it("leva a meta inicial, a frequência e os dias do plano, sem passos de rampa", () => {
    const plan = composePlan(plannerInputBuilder({ startDate: MONDAY }), [
      { questId: "focus_block", step: "focus", score: null },
    ]);
    const quest = plan.quests[0];
    if (!quest) throw new Error("empty plan");

    expect(plannedWeekItem(quest)).toEqual({
      questId: "focus_block",
      goal: quest.goal.kind === "yes_no" ? null : quest.goal.start,
      frequency: quest.frequency,
      days: quest.days,
      flexible: quest.flexible,
      rampSteps: 0,
    });
  });
});

describe('resumo da jornada com a resposta de "você já faz isso?"', () => {
  it("o resumo da jornada usa a resposta: meditar com 5 dias aparece em 5× no plano do resumo", () => {
    const summary = journeySummary({
      planner: plannerInputBuilder({ startDate: MONDAY }),
      selection: [
        { questId: "water", step: "base", score: null },
        { questId: "meditate", step: "area", score: 0.5, currentDays: 5 },
      ],
      day1: DAY1,
    });
    const meditate = summary.plan.quests.find((planned) => planned.questId === "meditate");

    expect(meditate?.frequency).toBe(5);
    expect(meditate?.days).toHaveLength(5);
  });
});
