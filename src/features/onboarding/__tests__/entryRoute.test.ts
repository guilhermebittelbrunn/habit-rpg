import { describe, expect, it } from "vitest";
import { entryRoute } from "../entryRoute";

describe("rota de entrada do app", () => {
  it("com programa abre a Hoje, com ou sem rascunho de refazer", () => {
    expect(entryRoute({ hasProgram: true, hasDraft: false })).toBe("/today");
    expect(entryRoute({ hasProgram: true, hasDraft: true })).toBe("/today");
  });

  it("sem programa e com rascunho retoma o questionário onde parou", () => {
    expect(entryRoute({ hasProgram: false, hasDraft: true })).toBe("/questions");
  });

  it("primeiro uso, sem programa nem rascunho, abre as boas-vindas", () => {
    expect(entryRoute({ hasProgram: false, hasDraft: false })).toBe("/welcome");
  });
});
