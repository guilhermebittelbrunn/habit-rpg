import { describe, expect, it } from "vitest";
import { type EngineError, type InvalidAnswerReason, isEngineError } from "@/engine/errors";
import {
  AREAS,
  type Area,
  deriveSignals,
  pruneHiddenAnswers,
  SLEEP_HELP,
  scaleLevel,
  VICES,
  validateAnswers,
  visibleQuestions,
} from "@/engine/questionnaire";
import type { Answers, QuestionId } from "@/engine/types";
import { answersBuilder } from "./fixtures/builders";

function visibleIds(answers: Answers): QuestionId[] {
  return visibleQuestions(answers).map((question) => question.id);
}

function catchEngineError(action: () => unknown): EngineError {
  try {
    action();
  } catch (error) {
    if (isEngineError(error)) return error;
    throw error;
  }
  throw new Error("expected an EngineError");
}

function expectInvalid(answers: Answers, question: QuestionId, reason: InvalidAnswerReason): void {
  const error = catchEngineError(() => validateAnswers(answers));
  expect(error.code).toBe("INVALID_ANSWERS");
  expect(error.details).toEqual({ question, reason });
}

function areaSequences(maxLength: number): Area[][] {
  const sequences: Area[][] = [];
  const extend = (prefix: Area[]) => {
    if (prefix.length > 0) sequences.push(prefix);
    if (prefix.length === maxLength) return;
    for (const area of AREAS) if (!prefix.includes(area)) extend([...prefix, area]);
  };
  extend([]);
  return sequences;
}

describe("visibilidade das perguntas", () => {
  it("mostra B1, B3, B4 e B5 só quando Saúde está em A2", () => {
    const health = ["B1", "B3", "B4", "B5"];

    expect(visibleIds({ A2: ["health"] })).toEqual(expect.arrayContaining(health));
    expect(visibleIds({ A2: ["mental", "career"] }).filter((id) => health.includes(id))).toEqual([]);
  });

  it("EB-R1: B2 aparece sem Saúde em A2, antes de S1", () => {
    const ids = visibleIds({ A2: ["mental", "career"] });

    expect(ids).toContain("B2");
    expect(ids.indexOf("B2")).toBe(ids.indexOf("S1") - 1);
    expect(visibleIds({ A2: ["health"] })).toContain("B2");
  });

  it.each([
    ["mental", ["C1", "C2"]],
    ["discipline", ["D1", "D2"]],
    ["crisis", ["E1", "E2"]],
    ["career", ["F1"]],
    ["study", ["F1"]],
    ["relationships", ["G1"]],
    ["purpose", ["H1"]],
  ] as const)("mostra o bloco da área %s só quando ela está em A2", (area, questions) => {
    expect(visibleIds({ A2: [area] })).toEqual(expect.arrayContaining([...questions]));
    expect(
      visibleIds({ A2: ["health"] }).filter((id) => (questions as readonly string[]).includes(id)),
    ).toEqual([]);
  });

  it("mostra F1 uma vez quando Carreira e Estudo estão em A2", () => {
    expect(visibleIds({ A2: ["career", "study"] }).filter((id) => id === "F1")).toEqual(["F1"]);
  });

  it("mostra V1 só quando Disciplina não está em A2", () => {
    expect(visibleIds({ A2: ["health"] })).toContain("V1");
    expect(visibleIds({ A2: ["health", "discipline"] })).not.toContain("V1");
  });

  it("mostra S3 só quando S2 é diferente de Não", () => {
    expect(visibleIds({ A2: ["career"], S2: "wake_earlier" })).toContain("S3");
    expect(visibleIds({ A2: ["career"], S2: "sleep_more" })).toContain("S3");
    expect(visibleIds({ A2: ["career"], S2: "no" })).not.toContain("S3");
    expect(visibleIds({ A2: ["career"] })).not.toContain("S3");
  });

  it("mostra entre 15 e 23 perguntas em todas as combinações de A2 e S2", () => {
    const sequences = areaSequences(3);
    const counts = sequences.flatMap((A2) => SLEEP_HELP.map((S2) => visibleQuestions({ A2, S2 }).length));

    expect(sequences).toHaveLength(400);
    expect(Math.min(...counts)).toBe(15);
    expect(Math.max(...counts)).toBe(23);
  });

  it("descarta B1, B3, B4 e B5 quando Saúde sai de A2 e mantém B2 e S1", () => {
    const answers = answersBuilder({
      A2: ["career"],
      B1: ["lose_weight"],
      B2: "days_0",
      B3: "no_time",
      B4: ["knee"],
      B5: ["gym"],
      S1: "poor",
    });

    const pruned = pruneHiddenAnswers(answers);

    expect(Object.keys(pruned).filter((id) => id.startsWith("B"))).toEqual(["B2"]);
    expect(pruned.B2).toBe("days_0");
    expect(pruned.S1).toBe("poor");
    expect(pruned.F1).toEqual(["concentration"]);
  });
});

describe("validação das respostas", () => {
  it("aceita as respostas completas do builder", () => {
    expect(() => validateAnswers(answersBuilder())).not.toThrow();
  });

  it("recusa 4 áreas em A2 com INVALID_ANSWERS", () => {
    expectInvalid(answersBuilder({ A2: ["health", "mental", "career", "study"] }), "A2", "too_many");
  });

  it("recusa A2 vazio", () => {
    expectInvalid(answersBuilder({ A2: [] }), "A2", "too_few");
  });

  it("recusa área repetida", () => {
    expectInvalid(answersBuilder({ A2: ["career", "career"] }), "A2", "duplicate");
  });

  it.each([0, 11, 5.5])("recusa S7 igual a %s", (confidence) => {
    expectInvalid(answersBuilder({ S7: confidence }), "S7", "out_of_range");
  });

  it("aceita S7 nas bordas 1 e 10", () => {
    expect(() => validateAnswers(answersBuilder({ S7: 1 }))).not.toThrow();
    expect(() => validateAnswers(answersBuilder({ S7: 10 }))).not.toThrow();
  });

  it("recusa Nenhuma junto de Joelho em B4", () => {
    const answers = answersBuilder({
      A2: ["health"],
      B1: ["conditioning"],
      B2: "days_2_3",
      B3: "no_time",
      B4: ["none", "knee"],
      B5: ["none"],
    });

    expectInvalid(answers, "B4", "exclusive_combined");
  });

  it("recusa Nenhum junto de outro vício em V1", () => {
    expectInvalid(answersBuilder({ V1: ["porn", "none"] }), "V1", "exclusive_combined");
  });

  it("recusa S11 vazio", () => {
    expectInvalid(answersBuilder({ S11: [] }), "S11", "too_few");
  });

  it("recusa pergunta visível sem resposta", () => {
    const { S4: _omitted, ...answers } = answersBuilder();

    expectInvalid(answers, "S4", "missing");
  });

  it("recusa pergunta condicional visível sem resposta", () => {
    expectInvalid(answersBuilder({ S2: "wake_earlier" }), "S3", "missing");
  });

  it("recusa opção que não existe", () => {
    expectInvalid(answersBuilder({ S1: "great" as never }), "S1", "unknown_option");
  });

  const HEALTH_BLOCK: Answers = {
    A2: ["health"],
    B1: ["gain_strength"],
    B3: "no_time",
    B4: ["none"],
    B5: ["none"],
  };

  it.each(["days_0", "days_1", "days_2_3", "days_4_plus"] as const)(
    "B2 aceita a faixa de dias %s",
    (days) => {
      const signals = deriveSignals(answersBuilder({ ...HEALTH_BLOCK, B2: days }));

      expect(signals.trainingDays).toBe(days);
    },
  );

  it("B2 recusa o nível da versão 1", () => {
    expectInvalid(answersBuilder({ ...HEALTH_BLOCK, B2: "beginner" as never }), "B2", "unknown_option");
  });

  it("ignora a resposta de uma pergunta que não está visível", () => {
    expect(() => validateAnswers(answersBuilder({ B1: ["invalid"] as never }))).not.toThrow();
  });
});

describe("sinais do questionário", () => {
  it("dá peso 3, 2 e 1 às áreas na ordem de A2", () => {
    const signals = deriveSignals(
      answersBuilder({ A2: ["purpose", "career", "relationships"], H1: ["faith"], G1: "partner" }),
    );

    expect(signals.areas).toEqual([
      { area: "purpose", weight: 3 },
      { area: "career", weight: 2 },
      { area: "relationships", weight: 1 },
    ]);
  });

  it("com Disciplina em A2, os vícios são os de D1 na ordem marcada", () => {
    const signals = deriveSignals(
      answersBuilder({ A2: ["discipline"], D1: ["smoking", "porn"], D2: "stress", V1: ["porn", "alcohol"] }),
    );

    expect(signals.vices).toEqual(["smoking", "porn"]);
    expect(signals.relapseTrigger).toBe("stress");
  });

  it("usa V1 como lista de vícios quando Disciplina não está em A2", () => {
    expect(deriveSignals(answersBuilder({ V1: ["porn", "alcohol"] })).vices).toEqual(["porn", "alcohol"]);
  });

  it("V1 Nenhum gera lista de vícios vazia", () => {
    expect(deriveSignals(answersBuilder({ V1: ["none"] })).vices).toEqual([]);
  });

  it("sem Saúde em A2, restrições e equipamentos ficam vazios e os dias de treino vêm de B2", () => {
    const signals = deriveSignals(
      answersBuilder({ A2: ["career"], B2: "days_0", B4: ["knee"], B5: ["gym"] }),
    );

    expect(signals.restrictions).toEqual([]);
    expect(signals.equipment).toEqual([]);
    expect(signals.trainingDays).toBe("days_0");
  });

  it("B4 Nenhuma e B5 Nenhum viram listas vazias", () => {
    const signals = deriveSignals(
      answersBuilder({
        A2: ["health"],
        B1: ["energy_sleep"],
        B2: "days_4_plus",
        B3: "no_time",
        B4: ["none"],
        B5: ["none"],
      }),
    );

    expect(signals.restrictions).toEqual([]);
    expect(signals.equipment).toEqual([]);
  });

  it("guarda restrições e equipamentos marcados no bloco de Saúde", () => {
    const signals = deriveSignals(
      answersBuilder({
        A2: ["health"],
        B1: ["gain_strength"],
        B2: "days_2_3",
        B3: "no_time",
        B4: ["knee", "back"],
        B5: ["gym", "pool"],
      }),
    );

    expect(signals.restrictions).toEqual(["knee", "back"]);
    expect(signals.equipment).toEqual(["gym", "pool"]);
  });

  it("descarta a resposta de pergunta oculta antes de gerar os sinais", () => {
    const signals = deriveSignals(answersBuilder({ S2: "no", S3: "between_5_6" }));

    expect(signals.wakeTarget).toBeNull();
  });

  it.each([
    ["número", 3],
    ["texto com áreas separadas por vírgula", "health,mental"],
  ])("A2 que não é lista (%s) gera INVALID_ANSWERS em A2, não TypeError", (_label, malformed) => {
    const error = catchEngineError(() => deriveSignals(answersBuilder({ A2: malformed as never })));

    expect(error.code).toBe("INVALID_ANSWERS");
    expect(error.details).toEqual({ question: "A2", reason: "missing" });
  });

  it("A2 em texto não mostra o bloco de uma área por coincidência de substring", () => {
    const ids = visibleIds({ A2: "health,mental" as never });

    expect(ids.filter((id) => id.startsWith("B") || id.startsWith("C"))).toEqual(["B2"]);
    expect(ids).toContain("V1");
  });

  it("lança INVALID_ANSWERS ao gerar sinais de respostas incompletas", () => {
    const { A1: _omitted, ...answers } = answersBuilder();

    expect(catchEngineError(() => deriveSignals(answers)).code).toBe("INVALID_ANSWERS");
  });

  it("S6 Já disciplinado tem nível 3", () => {
    expect(scaleLevel("S6", "disciplined")).toBe(3);
  });

  it("A1 No fundo do poço tem nível 5", () => {
    expect(scaleLevel("A1", "rock_bottom")).toBe(5);
  });

  it("nível de opção inexistente lança INVALID_ANSWERS", () => {
    expect(catchEngineError(() => scaleLevel("S6", "legendary")).details).toEqual({
      question: "S6",
      reason: "unknown_option",
    });
  });

  it("converte S9 60+ em 60 minutos", () => {
    expect(deriveSignals(answersBuilder({ S9: "min_60_plus" })).dailyMinutes).toBe(60);
  });

  it("converte S9 15 em 15 minutos", () => {
    expect(deriveSignals(answersBuilder({ S9: "min_15" })).dailyMinutes).toBe(15);
  });
});

describe("múltipla escolha nas perguntas de área e de hábito", () => {
  const MENTAL: Answers = { A2: ["mental"], C1: ["anxiety"] };

  it("C2 aceita várias formas de lidar", () => {
    const signals = deriveSignals(answersBuilder({ ...MENTAL, C2: ["phone", "talking"] }));

    expect(signals.coping).toEqual(["phone", "talking"]);
  });

  it("Nada em C2 não se combina com outra opção", () => {
    expectInvalid(answersBuilder({ ...MENTAL, C2: ["nothing", "phone"] }), "C2", "exclusive_combined");
  });

  it("D1 aceita todos os maus hábitos, sem limite", () => {
    const all = [...VICES];
    const signals = deriveSignals(answersBuilder({ A2: ["discipline"], D1: all, D2: "stress" }));

    expect(signals.vices).toEqual(all);
  });

  it("B1, C1, F1 e H1 recusam a terceira resposta", () => {
    expectInvalid(
      answersBuilder({
        A2: ["health"],
        B1: ["lose_weight", "gain_strength", "conditioning"],
        B2: "days_0",
        B3: "no_time",
        B4: ["none"],
        B5: ["none"],
      }),
      "B1",
      "too_many",
    );
    expectInvalid(
      answersBuilder({ ...MENTAL, C1: ["anxiety", "stress", "anger"], C2: ["talking"] }),
      "C1",
      "too_many",
    );
    expectInvalid(answersBuilder({ F1: ["concentration", "organization", "read_more"] }), "F1", "too_many");
    expectInvalid(answersBuilder({ A2: ["purpose"], H1: ["faith", "family", "building"] }), "H1", "too_many");
  });

  it("as respostas de área viram sinais na ordem marcada", () => {
    const signals = deriveSignals(
      answersBuilder({
        A2: ["health", "mental", "purpose"],
        B1: ["appearance", "lose_weight"],
        B2: "days_0",
        B3: "no_time",
        B4: ["none"],
        B5: ["none"],
        C1: ["stress", "anxiety"],
        C2: ["exercise"],
        H1: ["family", "faith"],
      }),
    );

    expect(signals.healthGoals).toEqual(["appearance", "lose_weight"]);
    expect(signals.mindIssues).toEqual(["stress", "anxiety"]);
    expect(signals.purposeFocuses).toEqual(["family", "faith"]);
    expect(signals.workFocuses).toEqual([]);
  });

  it("B4 aceita mobilidade limitada, gravidez ou pós-parto e outra limitação física", () => {
    const signals = deriveSignals(
      answersBuilder({
        A2: ["health"],
        B1: ["conditioning"],
        B2: "days_0",
        B3: "injury",
        B4: ["limited_mobility", "pregnancy_postpartum", "other_limitation"],
        B5: ["none"],
      }),
    );

    expect(signals.restrictions).toEqual(["limited_mobility", "pregnancy_postpartum", "other_limitation"]);
  });
});
