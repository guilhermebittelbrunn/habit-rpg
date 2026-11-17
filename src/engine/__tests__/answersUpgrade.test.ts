import { describe, expect, it } from "vitest";
import { isEngineError } from "@/engine/errors";
import { buildPlan } from "@/engine/planner";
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
  it("o questionário atual é a versão 2", () => {
    expect(QUESTIONNAIRE_VERSION).toBe(2);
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

  it("respostas da versão 1 sem B2 passam sem B2", () => {
    const { B2: _omitted, ...withoutB2 } = V1_PAYLOAD;

    expect(upgradeAnswers({ ...withoutB2, A2: ["career"] }, 1)).not.toHaveProperty("B2");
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
