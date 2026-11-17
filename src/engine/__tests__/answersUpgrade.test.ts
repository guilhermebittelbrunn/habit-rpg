import { describe, expect, it } from "vitest";
import { isEngineError } from "@/engine/errors";
import { buildPlan, currentTrainingDays } from "@/engine/planner";
import { buildProfile } from "@/engine/profile";
import { reviewWeek } from "@/engine/progression";
import {
  ANSWERS_UPGRADES,
  deriveSignals,
  QUESTIONNAIRE_VERSION,
  upgradeAnswers,
} from "@/engine/questionnaire";
import { answersBuilder, plannerInputBuilder, planToProgram, reviewInputBuilder } from "./fixtures/builders";

/** A payload as the first questionnaire stored it: one answer each in B1, C1, C2, D1, F1 and H1. */
const V1_PAYLOAD: Readonly<Record<string, unknown>> = {
  A1: "sad",
  A2: ["discipline", "health", "mental"],
  B1: "gain_strength",
  B2: "beginner",
  B3: "no_time",
  B4: ["knee"],
  B5: ["none"],
  C1: "anxiety",
  C2: "phone",
  D1: "smoking",
  D2: "stress",
  S1: "poor",
  S2: "no",
  S4: "convenience",
  S5: "very",
  S6: "need_structure",
  S7: 6,
  S8: "gradual",
  S9: "min_30",
  S10: "morning",
  S11: ["wake_up", "breakfast"],
};

function invalidAnswersReason(run: () => unknown): string | undefined {
  try {
    run();
  } catch (error) {
    if (isEngineError(error) && error.code === "INVALID_ANSWERS") return error.details?.reason;
    throw error;
  }
  throw new Error("expected an EngineError");
}

describe("respostas gravadas na versão 1", () => {
  it("MT-R5: o questionário atual é a versão 5", () => {
    expect(QUESTIONNAIRE_VERSION).toBe(5);
  });

  it("respostas da versão 1 viram listas de um item", () => {
    const upgraded = upgradeAnswers({ ...V1_PAYLOAD, F1: "read_more", H1: "faith" }, 1);

    expect(upgraded).toMatchObject({
      B1: ["gain_strength"],
      C1: ["anxiety"],
      C2: ["phone"],
      D1: ["smoking"],
      F1: ["read_more"],
      H1: ["faith"],
    });
  });

  it("a subida não mexe nas outras respostas nem no objeto recebido", () => {
    const payload = { ...V1_PAYLOAD };
    const upgraded = upgradeAnswers(payload, 1);

    expect(upgraded).toMatchObject({ A2: V1_PAYLOAD.A2, B4: ["knee"], S7: 6 });
    expect(payload.D1).toBe("smoking");
    expect(payload.B2).toBe("beginner");
  });

  it.each([
    ["beginner", "days_0"],
    ["inconsistent", "days_1"],
    ["sometimes", "days_2_3"],
    ["active", "days_4_plus"],
  ] as const)("B2 %s da versão 1 vira a faixa de dias %s pela posição", (level, days) => {
    expect(upgradeAnswers({ ...V1_PAYLOAD, B2: level }, 1).B2).toBe(days);
  });

  it("respostas da versão 1 sem B2 chegam à versão atual com B2 Nenhum", () => {
    const { B2: _omitted, ...withoutB2 } = V1_PAYLOAD;

    expect(upgradeAnswers({ ...withoutB2, A2: ["career"] }, 1).B2).toBe("days_0");
  });

  it("B2 desconhecido passa sem mudança e a validação recusa", () => {
    const upgraded = upgradeAnswers({ ...V1_PAYLOAD, B2: "elite" }, 1);

    expect(upgraded.B2).toBe("elite");
    expect(invalidAnswersReason(() => deriveSignals(upgraded))).toBe("unknown_option");
  });

  it.each([[3], [["beginner"]]])("B2 %j que não é texto passa sem mudança", (b2) => {
    expect(upgradeAnswers({ ...V1_PAYLOAD, B2: b2 }, 1).B2).toEqual(b2);
  });

  // Saúde em segundo lugar em A2 tira 10 de Body; B2 soma o mesmo delta que o nível da versão 1 somava.
  it.each([
    ["beginner", 35, "starter"],
    ["active", 60, "seeker"],
  ] as const)("respostas da versão 1 com B2 %s mantêm Body em %i e o tipo %s", (level, body, resetType) => {
    const signals = deriveSignals(upgradeAnswers({ ...V1_PAYLOAD, B2: level }, 1));
    const profile = buildProfile({ signals, baseline: null, healthSource: null });

    expect(profile.pillars.body).toBe(body);
    expect(profile.resetType).toBe(resetType);
  });

  it("respostas da versão 1 convertidas passam na validação da versão 2", () => {
    const signals = deriveSignals(upgradeAnswers(V1_PAYLOAD, 1));

    expect(signals.vices).toEqual(["smoking"]);
    expect(signals.coping).toEqual(["phone"]);
    expect(signals.healthGoals).toEqual(["gain_strength"]);
    expect(signals.mindIssues).toEqual(["anxiety"]);
  });

  it("C2 'nada' da versão 1 vira uma lista só com 'nada' e passa na validação da versão 2", () => {
    const upgraded = upgradeAnswers({ ...V1_PAYLOAD, C2: "nothing" }, 1);

    expect(upgraded.C2).toEqual(["nothing"]);
    expect(deriveSignals(upgraded).coping).toEqual(["nothing"]);
  });

  it("a revisão semanal de um programa da versão 1 rederiva os sinais e fecha a semana", () => {
    const signals = deriveSignals(upgradeAnswers(V1_PAYLOAD, 1));
    const profile = buildProfile({ signals, baseline: null, healthSource: null });
    const planner = plannerInputBuilder({ signals, profile });
    const { program, quests, week } = planToProgram(buildPlan(planner));

    const result = reviewWeek(reviewInputBuilder({ planner, program, quests, week }));

    expect(result.weekNumber).toBe(1);
    expect(result.nextWeek?.weekNumber).toBe(2);
  });

  it("respostas da versão atual passam sem mudança", () => {
    const current = answersBuilder({ A2: ["discipline"], D1: ["porn", "alcohol"], D2: "stress" });

    expect(upgradeAnswers(current, QUESTIONNAIRE_VERSION)).toEqual(current);
  });

  it("versão sem passo de subida lança INVALID_ANSWERS", () => {
    expect(invalidAnswersReason(() => upgradeAnswers(V1_PAYLOAD, 0))).toBe("unknown_version");
    expect(invalidAnswersReason(() => upgradeAnswers(V1_PAYLOAD, QUESTIONNAIRE_VERSION + 1))).toBe(
      "unknown_version",
    );
    expect(invalidAnswersReason(() => upgradeAnswers(V1_PAYLOAD, 1.5))).toBe("unknown_version");
  });

  it("existe um passo de subida para cada versão anterior à atual", () => {
    for (let version = 1; version < QUESTIONNAIRE_VERSION; version += 1) {
      expect(ANSWERS_UPGRADES[version], `version ${version}`).toBeTypeOf("function");
    }
  });
});

/** A payload as the second questionnaire stored it without the health area: B2 was not asked. */
const V2_PAYLOAD_WITHOUT_HEALTH: Readonly<Record<string, unknown>> = {
  A1: "neutral",
  A2: ["mental", "discipline"],
  C1: ["anxiety"],
  C2: ["phone"],
  D1: ["social_media"],
  D2: "stress",
  S1: "ok",
  S2: "wake_earlier",
  S3: "between_6_7",
  S4: "inconsistent",
  S5: "mostly",
  S6: "need_structure",
  S7: 5,
  S8: "light",
  S9: "min_30",
  S10: "morning",
  S11: ["wake_up", "breakfast", "lunch", "dinner"],
};

describe("respostas gravadas na versão 2", () => {
  it("EB-R7: respostas da versão 2 sem Saúde ganham B2 Nenhum", () => {
    const upgraded = upgradeAnswers(V2_PAYLOAD_WITHOUT_HEALTH, 2);

    expect(upgraded.B2).toBe("days_0");
    expect(deriveSignals(upgraded).trainingDays).toBe("days_0");
  });

  it("EB-R7: B2 respondido na versão 2 não muda", () => {
    const answered = { ...V2_PAYLOAD_WITHOUT_HEALTH, A2: ["health"], B2: "days_4_plus" };

    expect(upgradeAnswers(answered, 2).B2).toBe("days_4_plus");
  });

  it("EB-R7: a subida da versão 2 não mexe no objeto recebido", () => {
    const payload = { ...V2_PAYLOAD_WITHOUT_HEALTH };
    upgradeAnswers(payload, 2);

    expect(payload).not.toHaveProperty("B2");
  });

  it("EB-R7: a revisão semanal de um programa da versão 2 sem Saúde fecha a semana com 0 dias de treino", () => {
    const signals = deriveSignals(upgradeAnswers(V2_PAYLOAD_WITHOUT_HEALTH, 2));
    // The stored profile and plan came from version 2 signals, where B2 was never answered.
    const storedSignals = { ...signals, trainingDays: null };
    const profile = buildProfile({ signals: storedSignals, baseline: null, healthSource: null });
    const { program, quests, week } = planToProgram(
      buildPlan(plannerInputBuilder({ signals: storedSignals, profile })),
    );
    const planner = plannerInputBuilder({ signals, profile });

    const result = reviewWeek(reviewInputBuilder({ planner, program, quests, week }));

    expect(currentTrainingDays(planner)).toBe(0);
    expect(currentTrainingDays(plannerInputBuilder({ signals: storedSignals, profile }))).toBe(0);
    expect(result.weekNumber).toBe(1);
    expect(result.nextWeek?.weekNumber).toBe(2);
  });
});

const EVERY_WEEKDAY = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

/** A payload as the third questionnaire stored it: the practice days were not asked. */
const V3_PAYLOAD: Readonly<Record<string, unknown>> = { ...V2_PAYLOAD_WITHOUT_HEALTH, B2: "days_0" };

describe("respostas gravadas na versão 3", () => {
  it("WA-R9: respostas da versão 3 sem S12 sobem com os 7 dias", () => {
    const upgraded = upgradeAnswers(V3_PAYLOAD, 3);

    expect(upgraded.S12).toEqual(EVERY_WEEKDAY);
    expect(deriveSignals(upgraded).availableWeekdays).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("WA-R9: respostas da versão 1 chegam à 4 com S12 e passam por deriveSignals", () => {
    const upgraded = upgradeAnswers(V1_PAYLOAD, 1);

    expect(upgraded.S12).toEqual(EVERY_WEEKDAY);
    expect(deriveSignals(upgraded).availableWeekdays).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("WA-R9: S12 já presente passa sem mudança", () => {
    expect(upgradeAnswers({ ...V3_PAYLOAD, S12: ["mon", "wed", "fri"] }, 3).S12).toEqual([
      "mon",
      "wed",
      "fri",
    ]);
  });

  it("WA-R9: a subida da versão 3 não mexe no objeto recebido", () => {
    const payload = { ...V3_PAYLOAD };
    upgradeAnswers(payload, 3);

    expect(payload).not.toHaveProperty("S12");
  });

  it("WA-R9: a revisão semanal de um programa da versão 3 fecha a semana com os 7 dias", () => {
    const signals = deriveSignals(upgradeAnswers(V3_PAYLOAD, 3));
    const profile = buildProfile({ signals, baseline: null, healthSource: null });
    const planner = plannerInputBuilder({ signals, profile });
    const { program, quests, week } = planToProgram(buildPlan(planner));

    const result = reviewWeek(reviewInputBuilder({ planner, program, quests, week }));

    expect(result.weekNumber).toBe(1);
    expect(result.nextWeek?.weekNumber).toBe(2);
  });
});

/** A payload as the fourth questionnaire stored it: B5 mixed home and places and was asked only with health. */
const V4_PAYLOAD: Readonly<Record<string, unknown>> = {
  ...V3_PAYLOAD,
  A2: ["health", "mental", "discipline"],
  B1: ["gain_strength"],
  B3: "no_time",
  B4: ["none"],
  S12: EVERY_WEEKDAY,
};

describe("respostas gravadas na versão 4", () => {
  it.each([
    ["academia e bicicleta com Saúde", ["gym", "bike"], ["bike"], ["gym"]],
    ["piscina com Saúde", ["pool"], ["none"], ["pool"]],
    ["Nenhum com Saúde", ["none"], ["none"], ["none"]],
  ] as const)("MT-R5: B5 %s sobe para B5 e B6", (_label, b5, home, access) => {
    const upgraded = upgradeAnswers({ ...V4_PAYLOAD, B5: b5 }, 4);

    expect(upgraded.B5).toEqual(home);
    expect(upgraded.B6).toEqual(access);
    expect(upgraded.B7).toEqual(["none"]);
    expect(upgraded.B8).toEqual({ activity: "prefer_not" });
    expect(() => deriveSignals(upgraded)).not.toThrow();
  });

  it("MT-R5: sem Saúde e sem B5, B5 e B6 sobem com Nenhum", () => {
    const upgraded = upgradeAnswers({ ...V3_PAYLOAD, S12: EVERY_WEEKDAY }, 4);

    expect(upgraded).toMatchObject({
      B5: ["none"],
      B6: ["none"],
      B7: ["none"],
      B8: { activity: "prefer_not" },
    });
    expect(deriveSignals(upgraded)).toMatchObject({
      equipment: [],
      modalities: [],
      recentActivity: null,
      heightCm: null,
      weightKg: null,
    });
  });

  it("MT-R5: B5 gravada no rascunho sem Saúde em A2 não conta, como na versão 4", () => {
    const upgraded = upgradeAnswers({ ...V3_PAYLOAD, S12: EVERY_WEEKDAY, B5: ["gym"] }, 4);

    expect(upgraded.B5).toEqual(["none"]);
    expect(upgraded.B6).toEqual(["none"]);
    expect(deriveSignals(upgraded).equipment).toEqual([]);
  });

  it("MT-R5: a subida libera as mesmas quests que a versão 4 liberava", () => {
    const signals = deriveSignals(upgradeAnswers({ ...V4_PAYLOAD, B5: ["gym", "bike", "pool"] }, 4));

    expect([...signals.equipment].sort()).toEqual(["bike", "gym", "pool"]);
  });

  it("MT-R5: a subida da versão 4 não mexe no objeto recebido", () => {
    const payload = { ...V4_PAYLOAD, B5: ["gym"] };
    upgradeAnswers(payload, 4);

    expect(payload.B5).toEqual(["gym"]);
    expect(payload).not.toHaveProperty("B6");
    expect(payload).not.toHaveProperty("B8");
  });

  it("MT-R5: respostas da versão 1 chegam à 5 e passam por deriveSignals", () => {
    const upgraded = upgradeAnswers(V1_PAYLOAD, 1);

    expect(upgraded).toMatchObject({
      B5: ["none"],
      B6: ["none"],
      B7: ["none"],
      B8: { activity: "prefer_not" },
    });
    expect(deriveSignals(upgraded).recentActivity).toBeNull();
  });

  it("MT-R5: a revisão semanal de um programa da versão 4 fecha a semana sem INVALID_ANSWERS", () => {
    const signals = deriveSignals(upgradeAnswers({ ...V4_PAYLOAD, B5: ["gym"] }, 4));
    const profile = buildProfile({ signals, baseline: null, healthSource: null });
    const planner = plannerInputBuilder({ signals, profile });
    const { program, quests, week } = planToProgram(buildPlan(planner));

    const result = reviewWeek(reviewInputBuilder({ planner, program, quests, week }));

    expect(result.weekNumber).toBe(1);
    expect(result.nextWeek?.weekNumber).toBe(2);
  });
});
