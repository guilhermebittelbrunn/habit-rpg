import { describe, expect, it } from "vitest";
import {
  buildProfile,
  clampPillar,
  classifyResetType,
  computeDay1Attributes,
  computePillars,
  pickFocus,
} from "@/engine/profile";
import { deriveSignals } from "@/engine/questionnaire";
import type { Answers, PillarScores, QuestionnaireSignals } from "@/engine/types";
import { answersBuilder, baselineBuilder, signalsBuilder, weightedAreas } from "./fixtures/builders";

const NEUTRAL_PILLARS: PillarScores = {
  body: 60,
  mind: 60,
  rest: 60,
  fuel: 60,
  drive: 60,
  connection: 60,
  purpose: 60,
};

function pillars(overrides: Partial<PillarScores>): PillarScores {
  return { ...NEUTRAL_PILLARS, ...overrides };
}

describe("pilares", () => {
  it("pilar sem nenhuma regra aplicada fica em 60", () => {
    expect(computePillars(signalsBuilder(), null)).toEqual(NEUTRAL_PILLARS);
  });

  it("Mind com −55 em regras fica em 10", () => {
    const signals = signalsBuilder({
      areas: weightedAreas("mental", "crisis"),
      lifeState: "rock_bottom",
      coping: ["substances"],
    });

    expect(computePillars(signals, null).mind).toBe(10);
  });

  it("limita o pilar entre 10 e 90", () => {
    expect(clampPillar(95)).toBe(90);
    expect(clampPillar(5)).toBe(10);
    expect(clampPillar(55)).toBe(55);
  });

  it("1ª, 2ª e 3ª área tiram 15, 10 e 5 do pilar da área", () => {
    const result = computePillars(
      signalsBuilder({ areas: weightedAreas("health", "relationships", "purpose") }),
      null,
    );

    expect(result).toMatchObject({ body: 45, connection: 50, purpose: 55 });
  });

  it("Carreira 1ª e Estudo 2ª tiram 25 de Drive", () => {
    expect(computePillars(signalsBuilder({ areas: weightedAreas("career", "study") }), null).drive).toBe(35);
  });

  it("Mental e Crise tiram do mesmo pilar Mind", () => {
    expect(computePillars(signalsBuilder({ areas: weightedAreas("crisis") }), null).mind).toBe(45);
  });

  it.each([
    ["sad", 50],
    ["rock_bottom", 40],
    ["satisfied", 60],
    ["improving", 60],
    ["neutral", 60],
  ] as const)("A1 %s deixa Mind em %i", (lifeState, mind) => {
    expect(computePillars(signalsBuilder({ lifeState }), null).mind).toBe(mind);
  });

  it.each([
    ["days_0", 45],
    ["days_1", 50],
    ["days_2_3", 60],
    ["days_4_plus", 70],
  ] as const)("B2 %s deixa Body em %i", (trainingDays, body) => {
    expect(computePillars(signalsBuilder({ trainingDays }), null).body).toBe(body);
  });

  it.each([
    ["poor", 45],
    ["irregular", 40],
    ["good", 60],
    ["ok", 60],
  ] as const)("S1 %s deixa Rest em %i", (sleepQuality, rest) => {
    expect(computePillars(signalsBuilder({ sleepQuality }), null).rest).toBe(rest);
  });

  it.each([
    ["inconsistent", 55],
    ["convenience", 45],
    ["not_thinking", 40],
    ["healthy", 60],
  ] as const)("S4 %s deixa Fuel em %i", (diet, fuel) => {
    expect(computePillars(signalsBuilder({ diet }), null).fuel).toBe(fuel);
  });

  it.each([
    ["stuck_on_basics", 45],
    ["disciplined", 70],
    ["need_structure", 60],
    ["high_performance", 60],
  ] as const)("S6 %s deixa Drive em %i", (discipline, drive) => {
    expect(computePillars(signalsBuilder({ discipline }), null).drive).toBe(drive);
  });

  it("um vício tira 5 de Drive", () => {
    expect(computePillars(signalsBuilder({ vices: ["porn"] }), null).drive).toBe(55);
  });

  it("quatro vícios tiram só 15", () => {
    const signals = signalsBuilder({ vices: ["porn", "smoking", "gaming", "alcohol"] });

    expect(computePillars(signals, null).drive).toBe(45);
  });

  it("lidar com o celular tira 10 de Mind", () => {
    expect(computePillars(signalsBuilder({ coping: ["phone"] }), null).mind).toBe(50);
  });

  it("lidar com substâncias tira 10 de Mind e com exercício não tira nada", () => {
    expect(computePillars(signalsBuilder({ coping: ["substances"] }), null).mind).toBe(50);
    expect(computePillars(signalsBuilder({ coping: ["exercise"] }), null).mind).toBe(60);
  });

  it("celular e substâncias juntos em C2 tiram 10 de Mind uma vez só", () => {
    expect(computePillars(signalsBuilder({ coping: ["phone", "substances"] }), null).mind).toBe(50);
    expect(computePillars(signalsBuilder({ coping: ["exercise", "phone"] }), null).mind).toBe(50);
  });

  it("Nada em C2 não mexe em Mind", () => {
    expect(computePillars(signalsBuilder({ coping: ["nothing"] }), null).mind).toBe(60);
  });

  it("três vícios em D1 tiram 15 do Drive, como em V1", () => {
    const withD1 = (vices: Answers["D1"]) =>
      deriveSignals(answersBuilder({ A2: ["discipline"], D1: vices, D2: "stress" }));
    const withV1 = deriveSignals(answersBuilder({ V1: ["porn", "smoking", "alcohol"] }));
    const driveOf = (signals: QuestionnaireSignals) => computePillars({ ...signals, areas: [] }, null).drive;

    expect(driveOf(withD1(["porn", "smoking", "alcohol"]))).toBe(45);
    expect(driveOf(withD1(["porn", "smoking", "alcohol", "gaming"]))).toBe(45);
    expect(driveOf(withV1)).toBe(45);
  });

  it.each([
    [4999, 50],
    [5000, 60],
    [2999, 45],
    [3000, 50],
  ])("média de %i passos deixa Body em %i", (avgDailySteps, body) => {
    expect(computePillars(signalsBuilder(), baselineBuilder({ avgDailySteps })).body).toBe(body);
  });

  it.each([
    [0.9, 50],
    [1, 60],
    [2.9, 60],
    [3, 70],
  ])("%s treinos por semana deixam Body em %i", (workoutsPerWeek, body) => {
    expect(computePillars(signalsBuilder(), baselineBuilder({ workoutsPerWeek })).body).toBe(body);
  });

  it.each([
    [6.49, 45],
    [6.5, 60],
  ])("sono medido de %s h deixa Rest em %i", (avgSleepHours, rest) => {
    expect(computePillars(signalsBuilder(), baselineBuilder({ avgSleepHours })).rest).toBe(rest);
  });

  it("baseline nulo não muda Body nem Rest", () => {
    const result = computePillars(signalsBuilder(), null);

    expect(result.body).toBe(60);
    expect(result.rest).toBe(60);
  });

  it("sem dados de sono a regra do sono medido não se aplica e a de passos continua valendo", () => {
    const baseline = baselineBuilder({ avgDailySteps: 2000, workoutsPerWeek: null, avgSleepHours: null });

    const result = computePillars(signalsBuilder({ sleepQuality: "poor" }), baseline);

    expect(result.rest).toBe(45);
    expect(result.body).toBe(45);
  });

  it("baseline com todos os campos nulos dá o mesmo resultado que baseline ausente", () => {
    const signals = signalsBuilder({ trainingDays: "days_0", sleepQuality: "irregular" });
    const empty = { avgDailySteps: null, workoutsPerWeek: null, avgSleepHours: null };

    expect(computePillars(signals, empty)).toEqual(computePillars(signals, null));
  });

  it("S1 Irregular e sono medido de 6 h somam −35 em Rest", () => {
    const result = computePillars(
      signalsBuilder({ sleepQuality: "irregular" }),
      baselineBuilder({ avgSleepHours: 6 }),
    );

    expect(result.rest).toBe(25);
  });
});

describe("foco", () => {
  it("o pilar mais fraco vira o foco", () => {
    expect(pickFocus(pillars({ fuel: 35, mind: 40 }), weightedAreas("mental"))).toBe("fuel");
  });

  it("com Body como pilar mais fraco o foco é Body (no original, Body fraco gerava foco em Drive)", () => {
    const signals = signalsBuilder({
      areas: weightedAreas("health", "discipline"),
      trainingDays: "days_0",
    });

    const profile = buildProfile({ signals, baseline: null, healthSource: null });

    expect(profile.pillars.body).toBeLessThan(profile.pillars.drive);
    expect(profile.focus).toBe("body");
  });

  it("empate entre Body e Drive vai para a área escolhida primeiro", () => {
    const tied = pillars({ body: 40, drive: 40 });

    expect(pickFocus(tied, weightedAreas("discipline", "health"))).toBe("drive");
    expect(pickFocus(tied, weightedAreas("health", "discipline"))).toBe("body");
  });

  it("empate entre Rest e Drive com Drive em A2 vai para Drive", () => {
    expect(pickFocus(pillars({ rest: 40, drive: 40 }), weightedAreas("career"))).toBe("drive");
  });

  it("empate entre Rest e Fuel fora de A2 vai para Rest", () => {
    expect(pickFocus(pillars({ rest: 40, fuel: 40 }), weightedAreas("career"))).toBe("rest");
  });

  it("empate de todos os pilares sem área vai para Body", () => {
    expect(pickFocus(NEUTRAL_PILLARS, [])).toBe("body");
  });
});

describe("tipo de reset", () => {
  it.each([
    ["Rebuilder com a área Crise", signalsBuilder({ areas: weightedAreas("crisis") }), "rebuilder"],
    ["Rebuilder com A1 No fundo do poço", signalsBuilder({ lifeState: "rock_bottom" }), "rebuilder"],
    ["Starter com B2 Nenhum", signalsBuilder({ trainingDays: "days_0" }), "starter"],
    ["Starter com S6 Travo no básico", signalsBuilder({ discipline: "stuck_on_basics" }), "starter"],
    ["Fighter com B3 Desisto rápido", signalsBuilder({ obstacle: "give_up_fast" }), "fighter"],
    [
      "Striver com Alta performance e S7 = 5",
      signalsBuilder({ discipline: "high_performance", confidence: 5 }),
      "striver",
    ],
    ["Disciplined com S6 Já disciplinado", signalsBuilder({ discipline: "disciplined" }), "disciplined"],
    [
      "Optimizer com A1 Satisfeito e S6 Preciso de estrutura",
      signalsBuilder({ lifeState: "satisfied", discipline: "need_structure" }),
      "optimizer",
    ],
    ["Seeker com a área Mental", signalsBuilder({ areas: weightedAreas("mental") }), "seeker"],
    ["Challenger sem nenhuma regra", signalsBuilder({ areas: weightedAreas("career") }), "challenger"],
  ] as const)("classifica %s", (_name, signals, expected) => {
    expect(classifyResetType(signals)).toBe(expected);
  });

  it("Crise em A2 vence B2 Nenhum", () => {
    expect(
      classifyResetType(signalsBuilder({ areas: weightedAreas("crisis"), trainingDays: "days_0" })),
    ).toBe("rebuilder");
  });

  it("Alta performance com S7 = 6 e A1 Satisfeito é Optimizer", () => {
    const signals = signalsBuilder({ discipline: "high_performance", confidence: 6, lifeState: "satisfied" });

    expect(classifyResetType(signals)).toBe("optimizer");
  });

  it("Já disciplinado e A1 Satisfeito é Disciplined", () => {
    expect(classifyResetType(signalsBuilder({ discipline: "disciplined", lifeState: "satisfied" }))).toBe(
      "disciplined",
    );
  });

  it("Propósito em A2 sem outra regra é Seeker", () => {
    expect(classifyResetType(signalsBuilder({ areas: weightedAreas("purpose", "career") }))).toBe("seeker");
  });

  it("A1 Satisfeito com S6 Travo no básico é Starter, não Optimizer", () => {
    expect(classifyResetType(signalsBuilder({ lifeState: "satisfied", discipline: "stuck_on_basics" }))).toBe(
      "starter",
    );
  });
});

describe("atributos do Dia 1", () => {
  it("STR com Body 40 é 45", () => {
    expect(computeDay1Attributes(pillars({ body: 40 })).STR).toBe(45);
  });

  it("FOC usa só Drive", () => {
    expect(computeDay1Attributes(pillars({ drive: 80, rest: 10 })).FOC).toBe(55);
  });

  it("DIS usa a média de Drive e Rest", () => {
    expect(computeDay1Attributes(pillars({ drive: 80, rest: 40 })).DIS).toBe(50);
  });

  it("WIS usa a média de Mind e Purpose e CON a de Mind e Connection", () => {
    const result = computeDay1Attributes(pillars({ mind: 40, purpose: 80, connection: 40 }));

    expect(result.WIS).toBe(50);
    expect(result.CON).toBe(45);
  });

  it("Drive 45 e Rest 40 dão DIS 46 (45,625 arredondado)", () => {
    expect(computeDay1Attributes(pillars({ drive: 45, rest: 40 })).DIS).toBe(46);
  });

  it("perfis diferentes geram atributos diferentes (o original fixava 47/53/44/58/51 para todos)", () => {
    const neutral = computeDay1Attributes(NEUTRAL_PILLARS);
    const weak = computeDay1Attributes(pillars({ body: 30, drive: 40, mind: 35 }));

    expect(neutral).toEqual({ CON: 50, FOC: 50, DIS: 50, STR: 50, WIS: 50 });
    expect(weak).not.toEqual(neutral);
  });
});

describe("buildProfile", () => {
  const answers = answersBuilder({
    A1: "sad",
    A2: ["health", "mental"],
    B1: ["conditioning"],
    B2: "days_1",
    B3: "no_time",
    B4: ["knee"],
    B5: ["none"],
    C1: ["anxiety"],
    C2: ["phone"],
    V1: ["social_media", "gaming"],
    S1: "poor",
    S2: "wake_earlier",
    S3: "between_6_7",
    S4: "convenience",
    S7: 6,
  });
  const baseline = { avgDailySteps: 4000, workoutsPerWeek: 0.5, avgSleepHours: null };

  it("monta pilares, foco, tipo e atributos a partir das respostas e do baseline", () => {
    const profile = buildProfile({ signals: deriveSignals(answers), baseline, healthSource: "appleHealth" });

    expect(profile).toEqual({
      pillars: { body: 15, mind: 30, rest: 45, fuel: 45, drive: 50, connection: 60, purpose: 60 },
      focus: "body",
      resetType: "seeker",
      day1Attributes: { CON: 46, FOC: 48, DIS: 47, STR: 39, WIS: 46 },
    });
  });

  it("as mesmas respostas e o mesmo baseline geram sempre o mesmo perfil", () => {
    const first = buildProfile({ signals: deriveSignals(answers), baseline, healthSource: "appleHealth" });
    const second = buildProfile({ signals: deriveSignals(answers), baseline, healthSource: "appleHealth" });

    expect(second).toEqual(first);
  });

  it("monta o perfil sem nenhum dado de saúde", () => {
    const profile = buildProfile({ signals: deriveSignals(answers), baseline: null, healthSource: null });

    expect(profile.pillars).toMatchObject({ body: 35, rest: 45 });
    expect(profile.focus).toBe("mind");
  });

  it.each([
    ["simulado", "simulated"],
    ["sem fonte", null],
  ] as const)("HS-R2: baseline %s dá o mesmo perfil que nenhum dado de saúde", (_label, healthSource) => {
    const signals = deriveSignals(answers);
    const sleepy = { ...baseline, avgSleepHours: 5.5 };

    expect(buildProfile({ signals, baseline: sleepy, healthSource })).toEqual(
      buildProfile({ signals, baseline: null, healthSource: null }),
    );
  });

  it("HS-R2: o mesmo baseline medido pelo Apple Health move Body e Rest", () => {
    const signals = deriveSignals(answers);
    const sleepy = { ...baseline, avgSleepHours: 5.5 };
    const measured = buildProfile({ signals, baseline: sleepy, healthSource: "appleHealth" });
    const answersOnly = buildProfile({ signals, baseline: null, healthSource: null });

    expect(measured.pillars.body).toBeLessThan(answersOnly.pillars.body);
    expect(measured.pillars.rest).toBeLessThan(answersOnly.pillars.rest);
  });
});
