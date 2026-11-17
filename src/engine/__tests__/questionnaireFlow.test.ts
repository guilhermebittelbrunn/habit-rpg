import { describe, expect, it } from "vitest";
import {
  findQuestion,
  isAnswerValid,
  isQuestionnaireComplete,
  type MultipleQuestion,
  nextQuestion,
  previousQuestion,
  pruneHiddenAnswers,
  QUESTIONS,
  type Question,
  questionProgress,
  resumeQuestion,
  toggleOption,
  visibleQuestions,
} from "@/engine/questionnaire";
import type { Answers, QuestionId } from "@/engine/types";
import { answersBuilder } from "./fixtures/builders";

function question(id: QuestionId): Question {
  const found = findQuestion(id);
  if (!found) throw new Error(`unknown question ${id}`);
  return found;
}

function multiple(id: QuestionId): MultipleQuestion {
  const found = question(id);
  if (found.kind !== "multiple") throw new Error(`${id} is not a multiple-choice question`);
  return found;
}

/** Walks the flow from A1 with `nextQuestion`, the way the screen does. */
function walk(answers: Answers): QuestionId[] {
  const path: QuestionId[] = [];
  let current: QuestionId | null = "A1";
  while (current) {
    path.push(current);
    current = nextQuestion(answers, current);
  }
  return path;
}

const HEALTH_ANSWERS: Answers = {
  B1: ["gain_strength"],
  B2: "days_0",
  B3: "no_time",
  B4: ["knee"],
  B5: ["none"],
};

describe("R132: o fluxo anda só pelas perguntas visíveis, na ordem do questionário", () => {
  it("Saúde em A2 leva de A2 para B1", () => {
    expect(nextQuestion({ A2: ["health"] }, "A2")).toBe("B1");
  });

  it("sem Disciplina, V1 vem depois de H1 e B2 depois de V1", () => {
    expect(nextQuestion({ A2: ["purpose"] }, "H1")).toBe("V1");
    expect(nextQuestion({ A2: ["career"] }, "V1")).toBe("B2");
  });

  it("EB-R1 e MT-R1: sem Saúde, V1 leva a B2, B2 leva a B5 e B8 leva a S1", () => {
    expect(nextQuestion({ A2: ["mental", "career"] }, "V1")).toBe("B2");
    expect(nextQuestion({ A2: ["mental", "career"] }, "B2")).toBe("B5");
    expect(nextQuestion({ A2: ["mental", "career"] }, "B8")).toBe("S1");
    expect(previousQuestion({ A2: ["mental", "career"] }, "S1")).toBe("B8");
    expect(previousQuestion({ A2: ["mental", "career"] }, "B5")).toBe("B2");
  });

  it("com Disciplina, D2 leva direto para B2 e V1 não aparece", () => {
    const path = walk({ A2: ["discipline"], S2: "no" });

    expect(path).toContain("D2");
    expect(path).not.toContain("V1");
    expect(nextQuestion({ A2: ["discipline"] }, "D2")).toBe("B2");
  });

  it("S2 Não pula S3", () => {
    expect(nextQuestion({ A2: ["career"], S2: "no" }, "S2")).toBe("S4");
    expect(nextQuestion({ A2: ["career"], S2: "wake_earlier" }, "S2")).toBe("S3");
  });

  it("A1 não tem anterior e S11 não tem próxima", () => {
    expect(previousQuestion({}, "A1")).toBeNull();
    expect(nextQuestion(answersBuilder(), "S11")).toBeNull();
  });

  it("voltar de S1 leva a B8, de B5 a B2, de B2 sem Disciplina leva a V1, e de B1 leva a A2", () => {
    expect(previousQuestion({ A2: ["career"] }, "S1")).toBe("B8");
    expect(previousQuestion({ A2: ["career"] }, "B5")).toBe("B2");
    expect(previousQuestion({ A2: ["career"] }, "B2")).toBe("V1");
    expect(previousQuestion({ A2: ["health"] }, "B1")).toBe("A2");
  });

  it("a ordem dos blocos segue o questionário, não a ordem em que as áreas foram marcadas", () => {
    const path = walk({ A2: ["relationships", "health", "discipline"], S2: "no" });

    expect(path.slice(0, 14)).toEqual([
      "A1",
      "A2",
      "B1",
      "B3",
      "B4",
      "D1",
      "D2",
      "G1",
      "B2",
      "B5",
      "B6",
      "B7",
      "B8",
      "S1",
    ]);
  });

  it("nenhuma pergunta depende de pergunta posterior, então a resposta atual nunca esconde a própria pergunta", () => {
    const order = new Map(QUESTIONS.map((item, index) => [item.id, index]));
    for (const item of QUESTIONS) {
      const rule = item.visibleWhen;
      if (!rule) continue;
      const source: QuestionId = rule.kind === "answerIsNot" ? rule.question : "A2";
      expect(order.get(source) ?? Number.POSITIVE_INFINITY).toBeLessThan(order.get(item.id) ?? -1);
    }
  });
});

describe("R133: voltar e mudar uma resposta não apaga as outras", () => {
  it("tirar Saúde de A2 e pôr de volta devolve B1 a B5 respondidas", () => {
    const withHealth: Answers = { A1: "neutral", A2: ["health"], ...HEALTH_ANSWERS };
    const withMental: Answers = { ...withHealth, A2: ["mental"] };

    expect(visibleQuestions(withMental).map((item) => item.id)).not.toContain("B1");
    expect(nextQuestion(withMental, "A2")).toBe("C1");

    const backToHealth: Answers = { ...withMental, A2: ["health"] };
    expect(nextQuestion(backToHealth, "A2")).toBe("B1");
    expect(isAnswerValid(question("B1"), backToHealth.B1)).toBe(true);
    expect(backToHealth.B4).toEqual(["knee"]);
  });

  it("só a poda final tira as respostas das perguntas ocultas", () => {
    const draft = answersBuilder({ ...HEALTH_ANSWERS });

    expect(draft.B1).toEqual(["gain_strength"]);
    expect(pruneHiddenAnswers(draft).B1).toBeUndefined();
  });
});

describe("R134: progresso entre as perguntas visíveis", () => {
  it("com Saúde e Carreira, B1 é a 3ª de 23 antes de S2 ser respondida", () => {
    expect(questionProgress({ A2: ["health", "career"] }, "B1")).toEqual({ position: 3, total: 23 });
  });

  it("o total muda quando A2 muda", () => {
    expect(questionProgress({ A2: ["career"] }, "A2").total).toBe(20);
    expect(questionProgress({ A2: ["career", "health"] }, "A2").total).toBe(23);
    expect(questionProgress({ A2: ["career", "health", "discipline"] }, "A2").total).toBe(24);
  });

  it("o total muda quando S2 deixa S3 visível", () => {
    expect(questionProgress({ A2: ["career"], S2: "no" }, "S2")).toEqual({ position: 11, total: 20 });
    expect(questionProgress({ A2: ["career"], S2: "sleep_more" }, "S2")).toEqual({ position: 11, total: 21 });
  });

  it("a última pergunta fica na posição igual ao total", () => {
    const answers = answersBuilder();
    const { position, total } = questionProgress(answers, "S11");

    expect(position).toBe(total);
  });
});

describe("R135: retomar abre a primeira pergunta visível sem resposta válida", () => {
  it("rascunho até S4 retoma em S5", () => {
    const { S5, S6, S7, S8, S9, S10, S11, ...untilS4 } = answersBuilder();

    expect(resumeQuestion(untilS4)).toBe("S5");
  });

  it("rascunho completo retoma em S11", () => {
    expect(resumeQuestion(answersBuilder())).toBe("S11");
    expect(isQuestionnaireComplete(answersBuilder())).toBe(true);
  });

  it("rascunho vazio começa em A1", () => {
    expect(resumeQuestion({})).toBe("A1");
    expect(isQuestionnaireComplete({})).toBe(false);
  });

  it("resposta inválida no meio é onde a retomada para", () => {
    expect(resumeQuestion(answersBuilder({ S7: 42 }))).toBe("S7");
  });

  it("respostas de perguntas ocultas não seguram a retomada", () => {
    const answers = answersBuilder({ B1: ["gain_strength"], B4: ["knee", "none"] });

    expect(isQuestionnaireComplete(answers)).toBe(true);
  });
});

describe("R136: múltipla escolha guarda a ordem dos toques", () => {
  const A2 = multiple("A2");

  it("A2 marcada como Carreira, Saúde dá peso 3 para Carreira", () => {
    const afterCareer = toggleOption(A2, [], "career");
    const afterHealth = toggleOption(A2, afterCareer, "health");

    expect(afterHealth).toEqual(["career", "health"]);
  });

  it("desmarcar e marcar de novo põe a área no fim", () => {
    const start = ["career", "health", "mental"];
    const unmarked = toggleOption(A2, start, "career");

    expect(unmarked).toEqual(["health", "mental"]);
    expect(toggleOption(A2, unmarked, "career")).toEqual(["health", "mental", "career"]);
  });

  it("não muda a lista recebida", () => {
    const start = ["career"] as const;
    toggleOption(A2, start, "health");

    expect(start).toEqual(["career"]);
  });
});

describe("R137: Nenhuma é exclusiva e A2 aceita até 3", () => {
  it("Nenhuma em B4 limpa Joelho", () => {
    expect(toggleOption(multiple("B4"), ["knee", "back"], "none")).toEqual(["none"]);
  });

  it("Joelho tira Nenhuma", () => {
    expect(toggleOption(multiple("B4"), ["none"], "knee")).toEqual(["knee"]);
  });

  it("Nenhum em V1 limpa os vícios e sai quando um vício é marcado", () => {
    const V1 = multiple("V1");

    expect(toggleOption(V1, ["alcohol", "smoking"], "none")).toEqual(["none"]);
    expect(toggleOption(V1, ["none"], "gaming")).toEqual(["gaming"]);
  });

  it("a 4ª área é ignorada", () => {
    expect(toggleOption(multiple("A2"), ["career", "health", "mental"], "study")).toEqual([
      "career",
      "health",
      "mental",
    ]);
  });

  it("opção que não existe na pergunta lança INVALID_ANSWERS", () => {
    expect(() => toggleOption(multiple("A2"), [], "cooking")).toThrow(
      expect.objectContaining({ code: "INVALID_ANSWERS" }),
    );
  });
});

describe("R138: Continuar só com resposta válida", () => {
  it("S7 sem nota não vale", () => {
    expect(isAnswerValid(question("S7"), undefined)).toBe(false);
    expect(isAnswerValid(question("S7"), 7)).toBe(true);
  });

  it("S7 fora de 1 a 10 não vale", () => {
    expect(isAnswerValid(question("S7"), 0)).toBe(false);
    expect(isAnswerValid(question("S7"), 11)).toBe(false);
  });

  it("B4 com Nenhuma e Joelho não vale", () => {
    expect(isAnswerValid(question("B4"), ["none", "knee"])).toBe(false);
  });

  it("A2 vazia não vale", () => {
    expect(isAnswerValid(question("A2"), [])).toBe(false);
  });

  it("opção única fora da lista não vale", () => {
    expect(isAnswerValid(question("A1"), "great")).toBe(false);
    expect(isAnswerValid(question("A1"), "sad")).toBe(true);
  });
});

describe("toques em C2, D1 e nas perguntas de área", () => {
  it("tocar em Nada em C2 limpa as outras", () => {
    const C2 = multiple("C2");

    expect(toggleOption(C2, ["phone", "talking"], "nothing")).toEqual(["nothing"]);
    expect(toggleOption(C2, ["nothing"], "exercise")).toEqual(["exercise"]);
  });

  it("o terceiro toque em B1 é ignorado", () => {
    const B1 = multiple("B1");

    expect(toggleOption(B1, ["appearance", "lose_weight"], "conditioning")).toEqual([
      "appearance",
      "lose_weight",
    ]);
  });

  it("desmarcar uma resposta de B1 libera o próximo toque", () => {
    const B1 = multiple("B1");
    const freed = toggleOption(B1, ["appearance", "lose_weight"], "appearance");

    expect(toggleOption(B1, freed, "conditioning")).toEqual(["lose_weight", "conditioning"]);
  });

  it("D1 guarda os maus hábitos na ordem dos toques", () => {
    const D1 = multiple("D1");
    const afterPorn = toggleOption(D1, [], "porn");

    expect(toggleOption(D1, afterPorn, "alcohol")).toEqual(["porn", "alcohol"]);
  });

  it("B1, C1, F1, H1 e D1 mostram a ordem; C2 não", () => {
    for (const id of ["B1", "C1", "F1", "H1", "D1"] as const) expect(multiple(id).ordered).toBe(true);
    expect(multiple("C2").ordered).toBeUndefined();
  });
});
