import { describe, expect, it } from "vitest";
import { type EngineError, type InvalidAnswerReason, isEngineError } from "@/engine/errors";
import {
  AREAS,
  type Area,
  answeredVices,
  applyShortcut,
  type BodyQuestion,
  chooseBodyActivity,
  deriveSignals,
  findQuestion,
  isAnswerValid,
  isBodyMeasureValid,
  MODALITIES,
  type MultipleQuestion,
  matchingShortcut,
  pruneHiddenAnswers,
  SLEEP_HELP,
  scaleLevel,
  setBodyMeasure,
  toggleOption,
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
  it("mostra B1, B3 e B4 só quando Saúde está em A2", () => {
    const health = ["B1", "B3", "B4"];

    expect(visibleIds({ A2: ["health"] })).toEqual(expect.arrayContaining(health));
    expect(visibleIds({ A2: ["mental", "career"] }).filter((id) => health.includes(id))).toEqual([]);
  });

  it("EB-R1: B2 aparece sem Saúde em A2, antes de S1", () => {
    const ids = visibleIds({ A2: ["mental", "career"] });

    expect(ids).toContain("B2");
    expect(ids.slice(ids.indexOf("B2"), ids.indexOf("S1") + 1)).toEqual(["B2", "B5", "B6", "B7", "B8", "S1"]);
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

  it("mostra entre 20 e 27 perguntas em todas as combinações de A2 e S2", () => {
    const sequences = areaSequences(3);
    const counts = sequences.flatMap((A2) => SLEEP_HELP.map((S2) => visibleQuestions({ A2, S2 }).length));

    expect(sequences).toHaveLength(400);
    expect(Math.min(...counts)).toBe(20);
    expect(Math.max(...counts)).toBe(27);
  });

  it("descarta B1, B3 e B4 quando Saúde sai de A2 e mantém B2, B5 a B8 e S1", () => {
    const answers = answersBuilder({
      A2: ["career"],
      B1: ["lose_weight"],
      B2: "days_0",
      B3: "no_time",
      B4: ["knee"],
      B5: ["treadmill"],
      S1: "poor",
    });

    const pruned = pruneHiddenAnswers(answers);

    expect(Object.keys(pruned).filter((id) => id.startsWith("B"))).toEqual(["B2", "B5", "B6", "B7", "B8"]);
    expect(pruned.B2).toBe("days_0");
    expect(pruned.B5).toEqual(["treadmill"]);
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

  it("VS-R11: answeredVices lê D1 com disciplina, V1 sem ela e devolve vazio sem A2", () => {
    expect(answeredVices({ A2: ["discipline"], D1: ["smoking", "porn"], V1: ["alcohol"] })).toEqual([
      "smoking",
      "porn",
    ]);
    expect(answeredVices({ A2: ["career"], D1: ["smoking"], V1: ["porn", "alcohol"] })).toEqual([
      "porn",
      "alcohol",
    ]);
    expect(answeredVices({ A2: ["career"], V1: ["none"] })).toEqual([]);
    expect(answeredVices({ A2: ["discipline"] })).toEqual([]);
    expect(answeredVices({ V1: ["alcohol"] })).toEqual([]);
  });

  it("VS-R11: answeredVices concorda com deriveSignals em respostas válidas", () => {
    const answers = answersBuilder({ A2: ["discipline"], D1: ["gaming", "junk_food"], D2: "stress" });
    expect(answeredVices(answers)).toEqual(deriveSignals(answers).vices);
  });

  it("sem Saúde em A2, as restrições ficam vazias, o equipamento vem de B5 e B6 e os dias de treino de B2", () => {
    const signals = deriveSignals(
      answersBuilder({ A2: ["career"], B2: "days_0", B4: ["knee"], B5: ["treadmill"], B6: ["gym"] }),
    );

    expect(signals.restrictions).toEqual([]);
    expect(signals.equipment).toEqual(["treadmill", "gym"]);
    expect(signals.trainingDays).toBe("days_0");
  });

  it("B4 Nenhuma, B5 Nenhum, B6 Nenhum e B7 Nenhum em especial viram listas vazias", () => {
    const signals = deriveSignals(
      answersBuilder({
        A2: ["health"],
        B1: ["energy_sleep"],
        B2: "days_4_plus",
        B3: "no_time",
        B4: ["none"],
        B5: ["none"],
        B6: ["none"],
        B7: ["none"],
      }),
    );

    expect(signals.restrictions).toEqual([]);
    expect(signals.equipment).toEqual([]);
    expect(signals.modalities).toEqual([]);
  });

  it("guarda as restrições do bloco de Saúde e o equipamento de B5 e B6", () => {
    const signals = deriveSignals(
      answersBuilder({
        A2: ["health"],
        B1: ["gain_strength"],
        B2: "days_2_3",
        B3: "no_time",
        B4: ["knee", "back"],
        B5: ["bike"],
        B6: ["gym", "pool"],
      }),
    );

    expect(signals.restrictions).toEqual(["knee", "back"]);
    expect(signals.equipment).toEqual(["bike", "gym", "pool"]);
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

    expect(ids.filter((id) => id.startsWith("B") || id.startsWith("C"))).toEqual([
      "B2",
      "B5",
      "B6",
      "B7",
      "B8",
    ]);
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

function multipleQuestion(id: QuestionId): MultipleQuestion {
  const question = findQuestion(id);
  if (question?.kind !== "multiple") throw new Error(`${id} is not a multiple-choice question`);
  return question;
}

describe("dias da semana para praticar (S12)", () => {
  const S12 = multipleQuestion("S12");

  it("WA-R1: S12 aparece para todos, depois de S5 e antes de S6", () => {
    for (const A2 of areaSequences(2)) {
      for (const S2 of SLEEP_HELP) {
        const ids = visibleIds({ A2, S2 });
        expect(ids.indexOf("S12")).toBe(ids.indexOf("S5") + 1);
        expect(ids.indexOf("S6")).toBe(ids.indexOf("S12") + 1);
      }
    }
  });

  it("WA-R1: S12 tem os sete dias, de segunda a domingo, e pede pelo menos um", () => {
    expect(S12.options).toEqual(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
    expect(S12.minSelections).toBe(1);
    expect(S12.block).toBe("base");
  });

  it("WA-R1: S12 sem nenhum dia não vale (too_few)", () => {
    expectInvalid(answersBuilder({ S12: [] }), "S12", "too_few");
  });

  it("WA-R1: dia desconhecido em S12 não vale (unknown_option)", () => {
    expectInvalid(answersBuilder({ S12: ["mon", "holiday"] as never }), "S12", "unknown_option");
  });

  it("WA-R1: S12 sem resposta não vale (missing)", () => {
    const { S12: _omitted, ...withoutS12 } = answersBuilder();

    expectInvalid(withoutS12, "S12", "missing");
  });

  it("WA-R2: S12 seg, qua e sex vira availableWeekdays [1, 3, 5]", () => {
    expect(deriveSignals(answersBuilder({ S12: ["mon", "wed", "fri"] })).availableWeekdays).toEqual([
      1, 3, 5,
    ]);
  });

  it("WA-R2: a ordem dos toques não muda o sinal", () => {
    expect(deriveSignals(answersBuilder({ S12: ["fri", "wed", "mon"] })).availableWeekdays).toEqual([
      1, 3, 5,
    ]);
    expect(deriveSignals(answersBuilder({ S12: ["sun", "sat", "mon"] })).availableWeekdays).toEqual([
      0, 1, 6,
    ]);
  });

  it("WA-R3: cada atalho marca exatamente os seus dias, na ordem da pergunta", () => {
    expect(applyShortcut(S12, "work_days")).toEqual(["mon", "tue", "wed", "thu", "fri"]);
    expect(applyShortcut(S12, "mon_wed_fri")).toEqual(["mon", "wed", "fri"]);
    expect(applyShortcut(S12, "every_day")).toEqual(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]);
  });

  it("WA-R3: atalho substitui a seleção anterior", () => {
    const weekend = toggleOption(S12, ["sat"], "sun");
    const replaced = applyShortcut(S12, "mon_wed_fri");

    expect(weekend).toEqual(["sat", "sun"]);
    expect(replaced).toEqual(["mon", "wed", "fri"]);
    expect(applyShortcut(S12, "work_days")).not.toContain("sat");
  });

  it("WA-R3: seleção igual a um atalho o deixa ativo, e tirar um dia o desliga", () => {
    expect(matchingShortcut(S12, ["fri", "mon", "wed"])).toBe("mon_wed_fri");
    expect(matchingShortcut(S12, applyShortcut(S12, "work_days"))).toBe("work_days");
    expect(matchingShortcut(S12, applyShortcut(S12, "every_day"))).toBe("every_day");
    expect(matchingShortcut(S12, toggleOption(S12, ["mon", "wed", "fri"], "wed"))).toBeNull();
    expect(matchingShortcut(S12, ["mon", "wed", "fri", "sat"])).toBeNull();
    expect(matchingShortcut(S12, [])).toBeNull();
  });

  it("WA-R3: atalho desconhecido lança INVALID_ANSWERS", () => {
    const error = catchEngineError(() => applyShortcut(S12, "weekend"));

    expect(error.code).toBe("INVALID_ANSWERS");
    expect(error.details).toEqual({ question: "S12", reason: "unknown_option" });
  });

  it("WA-R3: pergunta sem atalhos não tem atalho ativo", () => {
    expect(matchingShortcut(multipleQuestion("A2"), ["career"])).toBeNull();
  });
});

function bodyQuestion(): BodyQuestion {
  const question = findQuestion("B8");
  if (question?.kind !== "body") throw new Error("B8 is not the body question");
  return question;
}

describe("equipamento, modalidade e atividade (B5 a B8)", () => {
  const B8 = bodyQuestion();

  it("MT-R1: B5 a B8 aparecem depois de B2 sem a área Saúde", () => {
    for (const A2 of areaSequences(2)) {
      const ids = visibleIds({ A2, S2: "no" });
      const from = ids.indexOf("B2");
      expect(ids.slice(from, from + 5), A2.join(",")).toEqual(["B2", "B5", "B6", "B7", "B8"]);
    }
    for (const id of ["B5", "B6", "B7", "B8"] as const) expect(findQuestion(id)?.block, id).toBe("base");
  });

  it("MT-R2: B5 lista o que há em casa e B6 o acesso fora de casa", () => {
    expect(multipleQuestion("B5").options).toEqual([
      "treadmill",
      "bike",
      "dumbbells",
      "resistance_band",
      "pull_up_bar",
      "none",
    ]);
    expect(multipleQuestion("B6").options).toEqual(["gym", "pool", "park_street", "none"]);
  });

  it.each(["B5", "B6", "B7"] as const)("MT-R2/MT-R3: %s aceita Nenhum só sozinho", (id) => {
    const question = multipleQuestion(id);
    const other = question.options[0] ?? "";

    expect(question.exclusiveOption).toBe("none");
    expect(toggleOption(question, [other], "none")).toEqual(["none"]);
    expect(toggleOption(question, ["none"], other)).toEqual([other]);
    expectInvalid(answersBuilder({ [id]: ["none", other] }), id, "exclusive_combined");
    expectInvalid(answersBuilder({ [id]: [] }), id, "too_few");
  });

  it("MT-R3: B7 lista as oito modalidades e aceita várias", () => {
    expect(multipleQuestion("B7").options).toEqual([...MODALITIES, "none"]);
    expect(deriveSignals(answersBuilder({ B7: ["treadmill", "weights"] })).modalities).toEqual([
      "treadmill",
      "weights",
    ]);
  });

  it("MT-R3: B7 Nenhum em especial vira lista vazia", () => {
    expect(deriveSignals(answersBuilder({ B7: ["none"] })).modalities).toEqual([]);
  });

  it("MT-R4: B8 lista as quatro atividades e Prefiro não informar por último", () => {
    expect(B8.options).toEqual(["still", "light_walks", "some_training", "regular_training", "prefer_not"]);
    expect(B8.height).toEqual({ min: 100, max: 250 });
    expect(B8.weight).toEqual({ min: 30, max: 300 });
  });

  it("MT-R4: B8 sem altura e peso é válida", () => {
    expect(() => validateAnswers(answersBuilder({ B8: { activity: "still" } }))).not.toThrow();
  });

  it("MT-R4: B8 com altura e peso dentro da faixa é válida, nas bordas também", () => {
    expect(() =>
      validateAnswers(answersBuilder({ B8: { activity: "still", heightCm: 100, weightKg: 300 } })),
    ).not.toThrow();
    expect(() =>
      validateAnswers(answersBuilder({ B8: { activity: "still", heightCm: 250, weightKg: 30 } })),
    ).not.toThrow();
  });

  it.each([
    ["altura abaixo de 100", { heightCm: 99 }],
    ["altura acima de 250", { heightCm: 251 }],
    ["peso abaixo de 30", { weightKg: 29 }],
    ["peso acima de 300", { weightKg: 301 }],
    ["altura com decimal", { heightCm: 170.5 }],
    ["peso em texto", { weightKg: "70" as never }],
  ])("MT-R4: %s é out_of_range", (_label, measures) => {
    expectInvalid(answersBuilder({ B8: { activity: "still", ...measures } }), "B8", "out_of_range");
  });

  it("MT-R4: B8 sem atividade é missing, mesmo com altura e peso", () => {
    expectInvalid(answersBuilder({ B8: { heightCm: 170, weightKg: 70 } }), "B8", "missing");
    const { B8: _omitted, ...withoutB8 } = answersBuilder();
    expectInvalid(withoutB8, "B8", "missing");
  });

  it("MT-R4: B8 com atividade fora da lista é unknown_option", () => {
    expectInvalid(answersBuilder({ B8: { activity: "marathon" as never } }), "B8", "unknown_option");
  });

  it("MT-R4: B8 em formato de lista é missing", () => {
    expectInvalid(answersBuilder({ B8: ["still"] as never }), "B8", "missing");
  });

  it("MT-R4: a regra do botão Continuar é a mesma da validação", () => {
    expect(isAnswerValid(B8, undefined)).toBe(false);
    expect(isAnswerValid(B8, {})).toBe(false);
    expect(isAnswerValid(B8, { activity: "prefer_not" })).toBe(true);
    expect(isAnswerValid(B8, { activity: "still", heightCm: 50 })).toBe(false);
  });

  it("MT-R4: campo vazio é válido e fora da faixa não", () => {
    expect(isBodyMeasureValid(B8, "heightCm", null)).toBe(true);
    expect(isBodyMeasureValid(B8, "heightCm", 170)).toBe(true);
    expect(isBodyMeasureValid(B8, "heightCm", 50)).toBe(false);
    expect(isBodyMeasureValid(B8, "weightKg", 70)).toBe(true);
    expect(isBodyMeasureValid(B8, "weightKg", 400)).toBe(false);
  });

  it("escolher a atividade mantém a altura e o peso já digitados", () => {
    expect(chooseBodyActivity(B8, { activity: "still", heightCm: 170 }, "light_walks")).toEqual({
      activity: "light_walks",
      heightCm: 170,
    });
    expect(chooseBodyActivity(B8, undefined, "prefer_not")).toEqual({ activity: "prefer_not" });
  });

  it("atividade desconhecida lança INVALID_ANSWERS", () => {
    const error = catchEngineError(() => chooseBodyActivity(B8, {}, "marathon"));

    expect(error.details).toEqual({ question: "B8", reason: "unknown_option" });
  });

  it("apagar um campo tira a chave da resposta", () => {
    const typed = setBodyMeasure({ activity: "still" }, "weightKg", 80);

    expect(typed).toEqual({ activity: "still", weightKg: 80 });
    expect(setBodyMeasure(typed, "weightKg", null)).toEqual({ activity: "still" });
    expect(setBodyMeasure(undefined, "heightCm", 170)).toEqual({ heightCm: 170 });
  });

  it("B8 vira atividade, altura e peso nos sinais; Prefiro não informar vira null", () => {
    expect(
      deriveSignals(answersBuilder({ B8: { activity: "some_training", heightCm: 180, weightKg: 75 } })),
    ).toMatchObject({
      recentActivity: "some_training",
      heightCm: 180,
      weightKg: 75,
    });
    expect(deriveSignals(answersBuilder({ B8: { activity: "prefer_not" } }))).toMatchObject({
      recentActivity: null,
      heightCm: null,
      weightKg: null,
    });
  });
});
