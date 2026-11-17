import { describe, expect, it } from "vitest";
import { addDays, weekdayOf } from "@/engine/calendar";
import { QUEST_CATALOG } from "@/engine/catalog";
import { composePlan } from "@/engine/planner";
import {
  applyReviewChoices,
  canAcceptSuggestion,
  decisionPrompts,
  type PendingReviewInput,
  pendingReview,
  ratePercent,
  reviewCards,
  reviewChoicesOf,
  reviewWeek,
  suggestionStart,
  swapOptionsFor,
  takenQuestIds,
  type WeekReviewInput,
  weekStartDate,
} from "@/engine/progression";
import type {
  CompletionRecord,
  LocalDate,
  PastQuestReview,
  ProgramQuest,
  QuestId,
  QuestNotes,
  ReviewCard,
  ReviewChoices,
  WeekItem,
  WeekPlan,
  WeekReviewResult,
} from "@/engine/types";
import {
  plannerInputBuilder,
  planToProgram,
  programInfoBuilder,
  programQuestBuilder,
  reviewInputBuilder,
  signalsBuilder,
  weekItemBuilder,
  weekPlanBuilder,
} from "./fixtures/builders";

const PROGRAM = programInfoBuilder();
const START = PROGRAM.startDate;

function dayOf(dayNumber: number): LocalDate {
  return addDays(START, dayNumber - 1);
}

function dateIn(weekNumber: number, offset: number): LocalDate {
  return addDays(weekStartDate(START, weekNumber), offset);
}

function doneOn(questId: QuestId, weekNumber: number, offsets: readonly number[]): CompletionRecord[] {
  return offsets.map((offset) => ({ questId, date: dateIn(weekNumber, offset), minimal: false }));
}

function allDone(week: WeekPlan): CompletionRecord[] {
  return week.items.flatMap((item) => doneOn(item.questId, week.weekNumber, item.days));
}

const WEEK_1_ITEMS: readonly WeekItem[] = [weekItemBuilder("water"), weekItemBuilder("reading")];

function pendingInput(dayNumber: number, overrides: Partial<PendingReviewInput> = {}): PendingReviewInput {
  return {
    program: PROGRAM,
    weeks: [weekPlanBuilder(1, WEEK_1_ITEMS)],
    quests: [programQuestBuilder("water"), programQuestBuilder("reading")],
    today: dayOf(dayNumber),
    lastReviewedWeek: null,
    ...overrides,
  };
}

interface CardCase {
  weekNumber?: number;
  item?: Partial<WeekItem>;
  state?: Partial<ProgramQuest>;
  doneOffsets?: readonly number[];
  notes?: QuestNotes;
  previous?: PastQuestReview;
  sleepHours?: number | null;
}

function cardInput(questId: QuestId, card: CardCase = {}): WeekReviewInput {
  const weekNumber = card.weekNumber ?? 1;
  return reviewInputBuilder({
    program: PROGRAM,
    week: weekPlanBuilder(weekNumber, [weekItemBuilder(questId, card.item)]),
    quests: [programQuestBuilder(questId, card.state)],
    completions: doneOn(questId, weekNumber, card.doneOffsets ?? []),
    notes: card.notes ? { [questId]: card.notes } : {},
    previous: card.previous ? { [questId]: card.previous } : {},
    sleepHours: card.sleepHours ?? null,
  });
}

function cardOf(input: WeekReviewInput, questId: QuestId): ReviewCard {
  const card = reviewCards(input, reviewWeek(input)).find((candidate) => candidate.questId === questId);
  if (!card) throw new Error(`no card for ${questId}`);
  return card;
}

const PUSH_UPS_WEEK: Partial<WeekItem> = { goal: 10, frequency: 2, days: [0, 3] };

describe("revisão pendente (R165)", () => {
  it("no Dia 7 não há revisão", () => {
    expect(pendingReview(pendingInput(7))).toBeNull();
  });

  it("no Dia 8 a semana 1 fica pendente", () => {
    expect(pendingReview(pendingInput(8))).toEqual({
      weekNumber: 1,
      week: weekPlanBuilder(1, WEEK_1_ITEMS),
      lastDay: "2026-11-15",
      canDefer: true,
    });
  });

  it("semana com revisão gravada não fica pendente", () => {
    expect(pendingReview(pendingInput(8, { lastReviewedWeek: 1 }))).toBeNull();
  });

  it("plano da semana seguinte gravado fecha a semana", () => {
    const weeks = [weekPlanBuilder(1, WEEK_1_ITEMS), weekPlanBuilder(2, WEEK_1_ITEMS)];

    expect(pendingReview(pendingInput(8, { weeks }))).toBeNull();
  });

  it("semana sem quest ativa não gera revisão", () => {
    const quests = [
      programQuestBuilder("water", { status: "removed", statusSince: "2026-11-14" }),
      programQuestBuilder("reading", { status: "paused", statusSince: "2026-11-14" }),
    ];

    expect(pendingReview(pendingInput(8, { quests }))).toBeNull();
  });

  it("no Dia 67 a semana 10 fica pendente", () => {
    expect(pendingReview(pendingInput(67, { lastReviewedWeek: 9 }))).toMatchObject({
      weekNumber: 10,
      lastDay: "2027-01-13",
      week: { weekNumber: 10, startDate: "2027-01-11" },
    });
  });

  it("antes do Dia 1 não há revisão", () => {
    expect(pendingReview(pendingInput(0))).toBeNull();
  });

  it("depois de revisar a semana 1 no Dia 8, a semana 2 só fica pendente no Dia 15", () => {
    const weeks = [weekPlanBuilder(1, WEEK_1_ITEMS), weekPlanBuilder(2, WEEK_1_ITEMS)];

    expect(pendingReview(pendingInput(14, { weeks, lastReviewedWeek: 1 }))).toBeNull();
    expect(pendingReview(pendingInput(15, { weeks, lastReviewedWeek: 1 }))?.weekNumber).toBe(2);
  });
});

describe("semana revisada (R166)", () => {
  it("no Dia 22 sem revisões a pendente é a semana 3 com os itens da semana 1", () => {
    const pending = pendingReview(pendingInput(22));

    expect(pending).toMatchObject({ weekNumber: 3, lastDay: "2026-11-29", canDefer: true });
    expect(pending?.week).toEqual({ weekNumber: 3, startDate: "2026-11-23", items: WEEK_1_ITEMS });
  });

  const week3Input = (): WeekReviewInput => {
    const base = reviewInputBuilder({ program: PROGRAM });
    const pending = pendingReview({
      program: base.program,
      weeks: [base.week],
      quests: base.quests,
      today: dayOf(22),
      lastReviewedWeek: null,
    });
    if (!pending) throw new Error("expected a pending review");
    return { ...base, week: pending.week, completions: allDone(pending.week) };
  };

  it("a revisão da semana 3 montada assim gera a semana 4", () => {
    const result = reviewWeek(week3Input());

    expect(result.weekNumber).toBe(3);
    expect(result.nextWeek).toMatchObject({ weekNumber: 4, startDate: "2026-11-30" });
  });

  it("revisão sem notas avança a quest com 100% e não gradua", () => {
    const result = reviewWeek(week3Input());

    expect(result.quests.map((review) => [review.questId, review.outcome, review.rate])).toEqual([
      ["water", "advance", 1],
      ["social_media", "advance", 1],
      ["reading", "advance", 1],
    ]);
    expect(result.xp.map((entry) => entry.kind)).toEqual(["week"]);
  });
});

describe("adiar a revisão (R167)", () => {
  it("no Dia 8 a revisão da semana 1 pode ser adiada", () => {
    expect(pendingReview(pendingInput(8))?.canDefer).toBe(true);
  });

  it("no Dia 9 a revisão da semana 1 não pode ser adiada", () => {
    expect(pendingReview(pendingInput(9))).toMatchObject({ weekNumber: 1, canDefer: false });
  });

  it("no Dia 67 a revisão da semana 10 pode ser adiada", () => {
    expect(pendingReview(pendingInput(67))?.canDefer).toBe(true);
  });

  it("no Dia 68 a revisão da semana 10 não pode ser adiada", () => {
    expect(pendingReview(pendingInput(68))).toMatchObject({ weekNumber: 10, canDefer: false });
  });

  it("no Dia 64 a revisão da semana 9 pode ser adiada e no Dia 66 já não pode", () => {
    expect(pendingReview(pendingInput(64, { lastReviewedWeek: 8 }))).toMatchObject({
      weekNumber: 9,
      lastDay: "2027-01-10",
      canDefer: true,
    });
    expect(pendingReview(pendingInput(66, { lastReviewedWeek: 8 }))).toMatchObject({
      weekNumber: 9,
      canDefer: false,
    });
  });

  it("depois de revisar a semana 10 nenhuma revisão fica pendente depois do fim do programa", () => {
    expect(pendingReview(pendingInput(67, { lastReviewedWeek: 10 }))).toBeNull();
    expect(pendingReview(pendingInput(100, { lastReviewedWeek: 10 }))).toBeNull();
  });
});

describe("pergunta com troca (R168)", () => {
  const askingReading = (weekNumber: number): WeekReviewInput => {
    const base = reviewInputBuilder({ program: PROGRAM });
    return {
      ...base,
      week: weekPlanBuilder(weekNumber, base.week.items),
      previous: { reading: { done: 0, scheduled: 5, automaticity: null, liking: null } },
    };
  };

  it("menos de 25% por 2 semanas oferece alternativas do mesmo pilar", () => {
    const review = reviewWeek(askingReading(6)).quests.find((candidate) => candidate.questId === "reading");

    expect(review).toMatchObject({ outcome: "step_back", askToChange: true });
    expect(review?.swapOptions).toEqual(["focus_block", "plan_day"]);
    const pillars = review?.swapOptions.map((id) => QUEST_CATALOG.find((quest) => quest.id === id)?.pillar);
    expect(pillars).toEqual(["drive", "drive"]);
  });

  it("na última semana a pergunta não oferece troca", () => {
    const review = reviewWeek(askingReading(10)).quests.find((candidate) => candidate.questId === "reading");

    expect(review).toMatchObject({ askToChange: true, swapOptions: [] });
  });
});

describe("card de resultado (R169)", () => {
  it("flexões na semana 5 com 100% mostram 12 → 15 e 2× → 3×", () => {
    const card = cardOf(
      cardInput("push_ups", {
        weekNumber: 5,
        item: { ...PUSH_UPS_WEEK, goal: 12, rampSteps: 1 },
        doneOffsets: [0, 3],
      }),
      "push_ups",
    );

    expect(card).toMatchObject({
      outcome: "advance",
      percent: 100,
      current: { goal: 12, frequency: 2, minimalPhase: false },
      next: { goal: 15, frequency: 3, minimalPhase: false },
      advanceHold: null,
      goalDisplay: { kind: "amount", unit: "count", limit: false },
      newDay: "2026-12-19",
      goalRaised: true,
    });
  });

  it("redes na semana 2 com 100% avançam sem mexer: a rampa ainda não começou", () => {
    const card = cardOf(
      cardInput("social_media", { weekNumber: 2, doneOffsets: [0, 1, 2, 3, 4, 5, 6] }),
      "social_media",
    );

    expect(card.outcome).toBe("advance");
    expect(card.next).toEqual({ ...card.current });
    expect(card.advanceHold).toBe("ramp_not_started");
  });

  const wakeWeek: CardCase = {
    item: { goal: 570, frequency: 6, days: [1, 2, 3, 4, 5, 6] },
    doneOffsets: [1, 2, 3, 4, 5, 6],
  };

  it("acordar com sono de 6,5 h: o sono segurou", () => {
    const card = cardOf(cardInput("wake_on_time", { ...wakeWeek, sleepHours: 6.5 }), "wake_on_time");

    expect(card).toMatchObject({
      outcome: "advance",
      current: { goal: 570, minimalPhase: false },
      next: { goal: 570, minimalPhase: false },
      advanceHold: "sleep_limit",
      goalDisplay: { kind: "clock" },
    });
  });

  it("acordar com 100% e sono de 7 h anda 15 minutos, sem explicação", () => {
    const card = cardOf(cardInput("wake_on_time", { ...wakeWeek, sleepHours: 7 }), "wake_on_time");

    expect(card).toMatchObject({ current: { goal: 570 }, next: { goal: 555 }, advanceHold: null });
  });

  it("flexões no alvo com 100%: já está na meta", () => {
    const card = cardOf(
      cardInput("push_ups", {
        weekNumber: 9,
        item: { goal: 30, frequency: 4, days: [0, 2, 4, 6], rampSteps: 8 },
        doneOffsets: [0, 2, 4, 6],
      }),
      "push_ups",
    );

    expect(card).toMatchObject({ outcome: "advance", advanceHold: "at_target" });
  });

  it("na semana 3 a próxima semana sai da versão mínima", () => {
    const card = cardOf(
      cardInput("push_ups", { weekNumber: 3, item: PUSH_UPS_WEEK, doneOffsets: [0, 3] }),
      "push_ups",
    );

    expect(card.current.minimalPhase).toBe(true);
    expect(card.next?.minimalPhase).toBe(false);
    expect(card.advanceHold).toBeNull();
    expect(card.newDay).toBe("2026-12-05");
  });

  it("flexões na semana 1 com 100%: dia novo no sábado 2026-11-21, sem meta nova", () => {
    const card = cardOf(
      cardInput("push_ups", { weekNumber: 1, item: PUSH_UPS_WEEK, doneOffsets: [0, 3] }),
      "push_ups",
    );

    expect(card).toMatchObject({
      outcome: "advance",
      current: { goal: 10, frequency: 2, minimalPhase: true },
      next: { goal: 10, frequency: 3, minimalPhase: true },
      advanceHold: null,
      newDay: "2026-11-21",
      goalRaised: false,
    });
  });

  it("flexões no alvo de frequência na semana 6 com 100%: só meta nova", () => {
    const card = cardOf(
      cardInput("push_ups", {
        weekNumber: 6,
        item: { goal: 12, frequency: 4, days: [0, 2, 4, 6], rampSteps: 1 },
        doneOffsets: [0, 2, 4, 6],
      }),
      "push_ups",
    );

    expect(card).toMatchObject({ next: { goal: 15, frequency: 4 }, newDay: null, goalRaised: true });
  });

  it("passo da rampa que o arredondamento deixa na mesma meta não mostra meta nova", () => {
    const card = cardOf(
      cardInput("balanced_meal", {
        weekNumber: 5,
        item: { goal: 1, rampSteps: 1 },
        doneOffsets: [0, 1, 2, 3, 4, 5, 6],
      }),
      "balanced_meal",
    );

    expect(card).toMatchObject({
      outcome: "advance",
      current: { goal: 1, frequency: 7 },
      next: { goal: 1, frequency: 7 },
      newDay: null,
      goalRaised: false,
    });
  });

  it("acordar que anda 15 minutos: meta nova sem dia", () => {
    const card = cardOf(cardInput("wake_on_time", { ...wakeWeek, sleepHours: 7 }), "wake_on_time");

    expect(card).toMatchObject({ newDay: null, goalRaised: true });
  });

  it("força em 4× com 100% na semana 1: nada sobe e a meta começa na semana 4", () => {
    const card = cardOf(
      cardInput("strength_training", {
        weekNumber: 1,
        item: { goal: 30, frequency: 4, days: [0, 2, 4, 6] },
        doneOffsets: [0, 2, 4, 6],
      }),
      "strength_training",
    );

    expect(card).toMatchObject({
      outcome: "advance",
      advanceHold: "ramp_not_started",
      newDay: null,
      goalRaised: false,
    });
    expect(card.next).toEqual(card.current);
  });

  it("recuo não mostra dia novo nem meta nova", () => {
    const card = cardOf(
      cardInput("push_ups", {
        weekNumber: 6,
        item: { goal: 12, frequency: 3, days: [0, 3, 5], rampSteps: 1 },
        doneOffsets: [0],
      }),
      "push_ups",
    );

    expect(card).toMatchObject({ outcome: "step_back", newDay: null, goalRaised: false });
  });

  it("mantém sem explicação de avanço", () => {
    const card = cardOf(
      cardInput("push_ups", {
        weekNumber: 5,
        item: { ...PUSH_UPS_WEEK, frequency: 4, days: [0, 2, 4, 6] },
        doneOffsets: [0, 2],
      }),
      "push_ups",
    );

    expect(card).toMatchObject({
      outcome: "hold",
      percent: 50,
      advanceHold: null,
      newDay: null,
      goalRaised: false,
    });
    expect(card.next).toEqual(card.current);
  });

  it("quest graduada não tem próxima semana", () => {
    const base = reviewInputBuilder({ program: PROGRAM });
    const week = weekPlanBuilder(3, base.week.items);
    const input: WeekReviewInput = {
      ...base,
      week,
      completions: allDone(week),
      notes: { reading: { automaticity: 8, liking: null } },
      previous: { reading: { done: 5, scheduled: 5, automaticity: 9, liking: null } },
    };

    expect(cardOf(input, "reading")).toMatchObject({ outcome: "graduate", next: null, advanceHold: null });
  });

  it("Ajustar o ambiente termina sem próxima semana", () => {
    const card = cardOf(
      cardInput("environment", { item: { frequency: 1, days: [0] }, doneOffsets: [0] }),
      "environment",
    );

    expect(card).toMatchObject({ outcome: "finished", next: null, advanceHold: null });
  });

  it("na última semana nenhum card tem próxima semana", () => {
    const card = cardOf(
      cardInput("push_ups", { weekNumber: 10, item: PUSH_UPS_WEEK, doneOffsets: [0] }),
      "push_ups",
    );

    expect(card.next).toBeNull();
    expect(card.advanceHold).toBeNull();
  });

  it("o mesmo input gera os mesmos cards", () => {
    const input = cardInput("push_ups", { weekNumber: 5, item: PUSH_UPS_WEEK, doneOffsets: [0, 3] });

    expect(reviewCards(input, reviewWeek(input))).toEqual(reviewCards(input, reviewWeek(input)));
  });
});

describe("início da quest sugerida (R169)", () => {
  const suggesting = (questId: QuestId) => {
    const input = reviewInputBuilder({ program: PROGRAM });
    return { input, result: { ...reviewWeek(input), suggestion: questId } };
  };

  it("planejar o dia, sem versão mínima, começa pela meta cheia", () => {
    const { input, result } = suggesting("plan_day");

    expect(suggestionStart(input, result)).toMatchObject({
      questId: "plan_day",
      goalDisplay: { kind: "check" },
      start: { minimalPhase: false },
    });
  });

  it("flexões começam pela versão mínima", () => {
    const { input, result } = suggesting("push_ups");

    expect(suggestionStart(input, result)).toMatchObject({
      questId: "push_ups",
      start: { minimalPhase: true },
    });
  });

  it("o início é o mesmo item que aceitar a sugestão grava", () => {
    const { input, result } = suggesting("push_ups");
    const accepted = applyReviewChoices(input, result, {
      acceptSuggestion: true,
      swaps: [],
      pause: [],
      remove: [],
    });
    const item = accepted.nextWeek?.items.find((candidate) => candidate.questId === "push_ups");

    expect(suggestionStart(input, result)?.start).toMatchObject({
      goal: item?.goal,
      frequency: item?.frequency,
    });
  });

  it("flexões sugeridas a quem treina 4 dias começam em 4×", () => {
    const planner = plannerInputBuilder({ signals: signalsBuilder({ trainingDays: "days_4_plus" }) });
    const input = reviewInputBuilder({ program: PROGRAM, planner });
    const result = { ...reviewWeek(input), suggestion: "push_ups" as const };
    const accepted = applyReviewChoices(input, result, {
      acceptSuggestion: true,
      swaps: [],
      pause: [],
      remove: [],
    });

    expect(accepted.nextWeek?.items.find((item) => item.questId === "push_ups")).toMatchObject({
      frequency: 4,
      rampSteps: 0,
    });
  });

  it("sem sugestão não há início", () => {
    const input = reviewInputBuilder({ program: PROGRAM });

    expect(suggestionStart(input, reviewWeek(input))).toBeNull();
  });
});

describe("porcentagem exibida (R170)", () => {
  it("4 de 5 é 80%", () => {
    expect(ratePercent(4, 5)).toBe(80);
  });

  it("39 de 49 é 79%", () => {
    expect(ratePercent(39, 49)).toBe(79);
  });

  it("29 de 100 é 29%, sem erro de ponto flutuante", () => {
    expect(ratePercent(29, 100)).toBe(29);
  });

  it("sem agendadas não há porcentagem", () => {
    expect(ratePercent(0, 0)).toBeNull();
  });
});

describe("escolhas da revisão (R171)", () => {
  const lowLiking = (): WeekReviewInput => ({
    ...reviewInputBuilder({ program: PROGRAM }),
    notes: { reading: { automaticity: null, liking: 2 } },
    previous: { reading: { done: 5, scheduled: 5, automaticity: null, liking: 2 } },
  });
  const noChoices: ReviewChoices = { acceptSuggestion: false, swaps: [], pause: [], remove: [] };

  /** Reading offers focus_block and plan_day, and the suggestion is plan_day too. */
  const withSuggestion = (): WeekReviewResult => ({ ...reviewWeek(lowLiking()), suggestion: "plan_day" });

  it("aceitar a sugestão a tira das trocas", () => {
    const result = withSuggestion();
    const choices = { ...noChoices, acceptSuggestion: true };

    expect(takenQuestIds(result, choices)).toEqual(new Set(["plan_day"]));
    expect(swapOptionsFor(result, choices, "reading")).toEqual(["focus_block"]);
  });

  it("trocar para a sugestão impede aceitá-la", () => {
    const result = withSuggestion();
    const choices = { ...noChoices, swaps: [{ from: "reading" as const, to: "plan_day" as const }] };

    expect(canAcceptSuggestion(result, choices)).toBe(false);
    expect(canAcceptSuggestion(result, noChoices)).toBe(true);
    expect(swapOptionsFor(result, choices, "reading")).toEqual(["focus_block", "plan_day"]);
  });

  it("sem sugestão não há o que aceitar", () => {
    expect(canAcceptSuggestion(reviewWeek(lowLiking()), noChoices)).toBe(false);
  });

  it("duas quests não trocam para a mesma alternativa: fica a que vem antes no plano", () => {
    const base = reviewWeek(lowLiking());
    const result: WeekReviewResult = {
      ...base,
      quests: base.quests.map((review) =>
        review.questId === "water" ? { ...review, swapOptions: ["plan_day", "prepare_tomorrow"] } : review,
      ),
    };
    const choices = { ...noChoices, swaps: [{ from: "reading" as const, to: "plan_day" as const }] };

    expect(swapOptionsFor(result, choices, "water")).toEqual(["prepare_tomorrow"]);
    const readingFirst = reviewChoicesOf(result, false, {
      reading: { kind: "swap", to: "plan_day" },
      water: { kind: "swap", to: "plan_day" },
    });
    const waterFirst = reviewChoicesOf(result, false, {
      water: { kind: "swap", to: "plan_day" },
      reading: { kind: "swap", to: "plan_day" },
    });
    const earlierInPlan = result.quests.find((review) => review.swapOptions.includes("plan_day"))?.questId;

    expect(readingFirst.swaps).toEqual([{ from: earlierInPlan, to: "plan_day" }]);
    expect(waterFirst).toEqual(readingFirst);
  });

  it("escolhas montadas passam no applyReviewChoices", () => {
    const input = lowLiking();
    const result = reviewWeek(input);
    const [to] = swapOptionsFor(result, noChoices, "reading");
    if (!to) throw new Error("expected a swap option for reading");

    const choices = reviewChoicesOf(result, false, {
      water: { kind: "keep" },
      reading: { kind: "swap", to },
    });
    const applied = applyReviewChoices(input, result, choices);

    expect(choices).toEqual({
      acceptSuggestion: false,
      swaps: [{ from: "reading", to }],
      pause: [],
      remove: [],
    });
    expect(applied.addedQuests.map((quest) => [quest.questId, quest.origin])).toEqual([[to, "swap"]]);
  });

  it("pausar e remover só valem quando a revisão pergunta", () => {
    const base = reviewInputBuilder({ program: PROGRAM });
    const input: WeekReviewInput = {
      ...base,
      week: weekPlanBuilder(6, base.week.items),
      previous: { reading: { done: 0, scheduled: 5, automaticity: null, liking: null } },
    };
    const result = reviewWeek(input);

    const choices = reviewChoicesOf(result, false, {
      reading: { kind: "pause" },
      water: { kind: "remove" },
    });

    expect(choices).toMatchObject({ pause: ["reading"], remove: [] });
    expect(applyReviewChoices(input, result, choices).statusChanges).toEqual([
      { questId: "reading", status: "paused", date: "2026-12-20" },
    ]);
  });

  it("decisão de uma quest fora da semana revisada não entra nas escolhas", () => {
    const result = reviewWeek(lowLiking());

    expect(reviewChoicesOf(result, false, { push_ups: { kind: "swap", to: "plan_day" } })).toEqual(noChoices);
    expect(reviewChoicesOf(result, false, { push_ups: { kind: "remove" } })).toEqual(noChoices);
  });

  it("manter não gera escolha", () => {
    expect(reviewChoicesOf(reviewWeek(lowLiking()), false, { reading: { kind: "keep" } })).toEqual(noChoices);
  });

  it("troca que a nota nova deixou de oferecer é descartada", () => {
    const input: WeekReviewInput = { ...lowLiking(), notes: { reading: { automaticity: null, liking: 4 } } };
    const result = reviewWeek(input);

    const choices = reviewChoicesOf(result, false, { reading: { kind: "swap", to: "plan_day" } });

    expect(choices.swaps).toEqual([]);
    expect(() => applyReviewChoices(input, result, choices)).not.toThrow();
  });

  it("aceitar a sugestão que já é alvo de troca não entra nas escolhas", () => {
    const result = withSuggestion();

    expect(
      reviewChoicesOf(result, true, { reading: { kind: "swap", to: "plan_day" } }).acceptSuggestion,
    ).toBe(false);
    expect(reviewChoicesOf(result, true, {}).acceptSuggestion).toBe(true);
  });
});

describe("decisões da revisão (R224)", () => {
  const LOW_WEEK: PastQuestReview = { done: 1, scheduled: 5, automaticity: null, liking: null };

  interface DecisionCase {
    weekNumber?: number;
    readingDone?: "one" | "all" | "none";
    notes?: WeekReviewInput["notes"];
    previous?: WeekReviewInput["previous"];
  }

  /** The review fixture (water, social media, reading) in a given week, with reading done once, always or never. */
  const decisionInput = ({
    weekNumber = 6,
    readingDone = "none",
    notes = {},
    previous = {},
  }: DecisionCase): WeekReviewInput => {
    const base = reviewInputBuilder({ program: PROGRAM });
    const week = weekPlanBuilder(weekNumber, base.week.items);
    const readingDays = week.items.find((item) => item.questId === "reading")?.days ?? [];
    const offsets = { one: readingDays.slice(0, 1), all: readingDays, none: [] }[readingDone];
    return { ...base, week, completions: doneOn("reading", weekNumber, offsets), notes, previous };
  };

  it("quest abaixo de 25% por 2 semanas pede decisão por taxa", () => {
    const input = decisionInput({ readingDone: "one", previous: { reading: LOW_WEEK } });

    expect(decisionPrompts(reviewWeek(input))).toEqual([{ questId: "reading", reason: "low_rate" }]);
  });

  it("gosto 2 ou menos por 2 semanas com alternativa pede decisão por gosto", () => {
    const input = decisionInput({
      readingDone: "all",
      notes: { reading: { automaticity: null, liking: 2 } },
      previous: { reading: { done: 5, scheduled: 5, automaticity: null, liking: 2 } },
    });

    expect(decisionPrompts(reviewWeek(input))).toEqual([{ questId: "reading", reason: "low_liking" }]);
  });

  it("taxa e gosto baixos juntos pedem uma decisão só, por taxa", () => {
    const input = decisionInput({
      readingDone: "one",
      notes: { reading: { automaticity: null, liking: 1 } },
      previous: { reading: { ...LOW_WEEK, liking: 2 } },
    });

    expect(decisionPrompts(reviewWeek(input))).toEqual([{ questId: "reading", reason: "low_rate" }]);
  });

  it("sem a nota desta semana o gosto baixo da anterior não pede decisão", () => {
    const input = decisionInput({
      readingDone: "all",
      previous: { reading: { done: 5, scheduled: 5, automaticity: null, liking: 1 } },
    });

    expect(decisionPrompts(reviewWeek(input))).toEqual([]);
  });

  it("gosto baixo na última semana não pede decisão", () => {
    const input = decisionInput({
      weekNumber: 10,
      readingDone: "all",
      notes: { reading: { automaticity: null, liking: 1 } },
      previous: { reading: { done: 5, scheduled: 5, automaticity: null, liking: 1 } },
    });

    expect(decisionPrompts(reviewWeek(input))).toEqual([]);
  });

  it("taxa baixa na última semana pede decisão", () => {
    // Week 10 is cut short by the end of the program, so one done day there is already above 25%.
    const input = decisionInput({ weekNumber: 10, previous: { reading: LOW_WEEK } });

    expect(decisionPrompts(reviewWeek(input))).toEqual([{ questId: "reading", reason: "low_rate" }]);
  });

  it("decisões seguem a ordem do plano", () => {
    const missed: PastQuestReview = { done: 0, scheduled: 7, automaticity: null, liking: null };
    const result = reviewWeek(decisionInput({ previous: { water: missed, reading: LOW_WEEK } }));
    const asked = result.quests.filter((review) => review.askToChange).map((review) => review.questId);

    expect(asked).toEqual(["water", "reading"]);
    expect(decisionPrompts(result).map((prompt) => prompt.questId)).toEqual(asked);
    expect(decisionPrompts({ quests: [...result.quests].reverse() }).map((prompt) => prompt.questId)).toEqual(
      ["reading", "water"],
    );
  });
});

describe("rampa dentro dos dias da S12", () => {
  const MON_WED_FRI = [1, 3, 5];
  const WORK_DAYS = [1, 2, 3, 4, 5];
  const weekdaysOf = (days: readonly number[]) =>
    days.map((offset) => weekdayOf(addDays(START, offset))).sort((a, b) => a - b);

  /** Week 1 of a plan with the given S12 days, then `reviews` weeks done in full. */
  function rampedWeeks(
    weekdays: readonly number[],
    questIds: readonly QuestId[],
    reviews: number,
  ): WeekPlan[] {
    const planner = plannerInputBuilder({
      signals: signalsBuilder({ availableWeekdays: weekdays }),
      startDate: START,
    });
    const plan = composePlan(
      planner,
      questIds.map((questId) => ({ questId, step: "focus" as const, score: null })),
    );
    const { program, quests, week } = planToProgram(plan);
    const weeks = [week];
    for (let review = 0; review < reviews; review++) {
      const current = weeks[weeks.length - 1] as WeekPlan;
      const result = reviewWeek(
        reviewInputBuilder({ planner, program, quests, week: current, completions: allDone(current) }),
      );
      if (!result.nextWeek) throw new Error("expected a next week");
      weeks.push(result.nextWeek);
    }
    return weeks;
  }

  const itemOf = (week: WeekPlan | undefined, questId: QuestId) =>
    week?.items.find((item) => item.questId === questId);

  it("WA-R7: com seg, qua e sex, um treino 2× aprovado sobe para 3× na sexta e para em 3×", () => {
    const weeks = rampedWeeks(MON_WED_FRI, ["push_ups"], 3);

    expect(itemOf(weeks[0], "push_ups")).toMatchObject({ frequency: 2, days: [0, 2] });
    expect(itemOf(weeks[1], "push_ups")).toMatchObject({ frequency: 3, days: [0, 2, 4] });
    expect(weekdaysOf(itemOf(weeks[1], "push_ups")?.days ?? [])).toEqual(MON_WED_FRI);
    expect(itemOf(weeks[2], "push_ups")).toMatchObject({ frequency: 3, days: [0, 2, 4] });
    expect(itemOf(weeks[3], "push_ups")).toMatchObject({ frequency: 3, days: [0, 2, 4] });
  });

  it("WA-R7: com dias úteis, a rampa nunca põe prática no sábado ou domingo", () => {
    const weeks = rampedWeeks(WORK_DAYS, ["push_ups", "meditate", "reading"], 6);

    for (const week of weeks) {
      for (const item of week.items) {
        expect(
          weekdaysOf(item.days).every((day) => WORK_DAYS.includes(day)),
          item.questId,
        ).toBe(true);
      }
    }
    expect(itemOf(weeks[0], "meditate")?.frequency).toBe(3);
    expect(itemOf(weeks[6], "meditate")?.frequency).toBe(5);
  });

  it("WA-R8: os dias da semana 1 continuam quando a frequência sobe", () => {
    const weeks = rampedWeeks(WORK_DAYS, ["reading"], 1);
    const first = itemOf(weeks[0], "reading")?.days ?? [];
    const second = itemOf(weeks[1], "reading")?.days ?? [];

    expect(first).toHaveLength(4);
    expect(second).toHaveLength(5);
    expect(first.every((day) => second.includes(day))).toBe(true);
  });

  it("WA-R10: sugestão aceita com seg, qua e sex cai só nesses dias", () => {
    const planner = plannerInputBuilder({
      signals: signalsBuilder({ availableWeekdays: MON_WED_FRI, trainingDays: "days_4_plus" }),
    });
    const input = reviewInputBuilder({ program: PROGRAM, planner });
    const result = { ...reviewWeek(input), suggestion: "push_ups" as const };
    const accepted = applyReviewChoices(input, result, {
      acceptSuggestion: true,
      swaps: [],
      pause: [],
      remove: [],
    });
    const item = itemOf(accepted.nextWeek ?? undefined, "push_ups");

    expect(item?.frequency).toBe(2);
    expect(weekdaysOf(item?.days ?? []).every((day) => MON_WED_FRI.includes(day))).toBe(true);
  });
});
