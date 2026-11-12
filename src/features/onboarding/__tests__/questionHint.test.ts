import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { findQuestion, type Question } from "@/engine/questionnaire";
import type { QuestionId } from "@/engine/types";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";
import { questionHint } from "../questionOptions";

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return instance.t;
}

function question(id: QuestionId): Question {
  const found = findQuestion(id);
  if (!found) throw new Error(`unknown question ${id}`);
  return found;
}

describe("dica abaixo do título da pergunta", () => {
  it("A2 pede até 3, a mais importante primeiro", async () => {
    expect(questionHint(await translator("pt-BR"), question("A2"))).toBe("Até 3, a mais importante primeiro");
    expect(questionHint(await translator("en"), question("A2"))).toBe("Up to 3, most important first");
  });

  it("B1, C1, F1 e H1 pedem até 2, a mais importante primeiro", async () => {
    const t = await translator("pt-BR");
    for (const id of ["B1", "C1", "F1", "H1"] as const) {
      expect(questionHint(t, question(id)), id).toBe("Até 2, a mais importante primeiro");
    }
  });

  it("D1 pede uma ou mais, a mais importante primeiro", async () => {
    expect(questionHint(await translator("pt-BR"), question("D1"))).toBe(
      "Uma ou mais, a mais importante primeiro",
    );
    expect(questionHint(await translator("en"), question("D1"))).toBe("One or more, most important first");
  });

  it("múltipla escolha sem ordem pede uma ou mais", async () => {
    const t = await translator("pt-BR");
    for (const id of ["B4", "B5", "C2", "V1", "S11"] as const) {
      expect(questionHint(t, question(id)), id).toBe("Escolha uma ou mais");
    }
  });

  it("escolha única e nota não têm dica", async () => {
    const t = await translator("pt-BR");
    expect(questionHint(t, question("A1"))).toBeNull();
    expect(questionHint(t, question("S7"))).toBeNull();
  });
});
