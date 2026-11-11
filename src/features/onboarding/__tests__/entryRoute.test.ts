import { describe, expect, it } from "vitest";
import { entryRoute } from "../entryRoute";

describe("rota de entrada do app", () => {
  it("com programa e contrato abre a Hoje, com ou sem rascunho de refazer", () => {
    expect(entryRoute({ hasProgram: true, hasDraft: false, needsContract: false })).toBe("/today");
    expect(entryRoute({ hasProgram: true, hasDraft: true, needsContract: false })).toBe("/today");
  });

  it("com programa sem contrato antes do fim, abre o contrato", () => {
    expect(entryRoute({ hasProgram: true, hasDraft: false, needsContract: true })).toBe("/contract");
    expect(entryRoute({ hasProgram: true, hasDraft: true, needsContract: true })).toBe("/contract");
  });

  it("sem programa e com rascunho retoma o questionário onde parou", () => {
    expect(entryRoute({ hasProgram: false, hasDraft: true, needsContract: false })).toBe("/questions");
  });

  it("primeiro uso, sem programa nem rascunho, abre as boas-vindas", () => {
    expect(entryRoute({ hasProgram: false, hasDraft: false, needsContract: false })).toBe("/welcome");
  });
});
