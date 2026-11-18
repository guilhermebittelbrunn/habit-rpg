import { describe, expect, it } from "vitest";
import { COMPANION_STAGE_BY_PHASE } from "@/engine/constants";
import { programPhase } from "@/engine/progression";
import { COMPANION_STAGES, PROGRAM_PHASES } from "@/engine/types";
import { companionStage } from "@/engine/xp";

function stageOnDay(dayNumber: number) {
  return companionStage(programPhase(dayNumber));
}

describe("estágio do companheiro", () => {
  it("CP-R1: filhote na fundação, do Dia 1 ao 21", () => {
    expect([1, 10, 21].map(stageOnDay)).toEqual(["kit", "kit", "kit"]);
  });

  it("CP-R2: jovem na construção, do Dia 22 ao 44", () => {
    expect([22, 30, 44].map(stageOnDay)).toEqual(["young", "young", "young"]);
  });

  it("CP-R3: adulta na consolidação, do Dia 45 ao 66", () => {
    expect([45, 50, 66].map(stageOnDay)).toEqual(["adult", "adult", "adult"]);
  });

  it("CP-R4: depois do Dia 66 continua adulta", () => {
    expect([67, 140].map(stageOnDay)).toEqual(["adult", "adult"]);
  });

  it("CP-R5: antes do Dia 1 é filhote", () => {
    expect([0, -2].map(stageOnDay)).toEqual(["kit", "kit"]);
  });

  it("CP-R6: o Dia 1 de um ciclo novo volta ao filhote, mesmo depois da adulta", () => {
    expect(stageOnDay(66)).toBe("adult");
    expect(stageOnDay(1)).toBe("kit");
  });

  it("CP-R8: toda fase tem um estágio conhecido, e os três estágios aparecem em ordem", () => {
    for (const phase of PROGRAM_PHASES) {
      expect(COMPANION_STAGES).toContain(companionStage(phase));
    }
    expect(Object.keys(COMPANION_STAGE_BY_PHASE).sort()).toEqual([...PROGRAM_PHASES].sort());
    expect(PROGRAM_PHASES.filter((phase) => phase !== "after").map(companionStage)).toEqual([
      ...COMPANION_STAGES,
    ]);
  });
});
