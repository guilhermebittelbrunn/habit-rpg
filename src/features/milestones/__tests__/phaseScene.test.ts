import { describe, expect, it } from "vitest";
import { CELEBRATION_SCENE_FOCUS, EXTRA_ART, PHASE_SCENE_FOCUS } from "../../illustrations/scenes";
import { cycleEndScene, phaseChangeScene } from "../phaseScene";

const BUILDING = { uri: "phase_building.webp" };
const CONSOLIDATION = { uri: "phase_consolidation.webp" };
const CYCLE_END = { uri: "cycle_end.webp" };
const CELEBRATION = { uri: "celebration.webp" };

describe("fundo da troca de fase", () => {
  it("a construção usa a arte dela", () => {
    expect(phaseChangeScene("building", { phase_building: BUILDING, celebration: CELEBRATION })).toEqual({
      source: BUILDING,
      focus: PHASE_SCENE_FOCUS.phase_building,
    });
  });

  it("a consolidação sem arte usa a da construção", () => {
    const art = { phase_building: BUILDING, phase_consolidation: null, celebration: CELEBRATION };

    expect(phaseChangeScene("consolidation", art)).toEqual({
      source: BUILDING,
      focus: PHASE_SCENE_FOCUS.phase_building,
    });
  });

  it("a consolidação com arte usa a dela", () => {
    const art = { phase_building: BUILDING, phase_consolidation: CONSOLIDATION, celebration: CELEBRATION };

    expect(phaseChangeScene("consolidation", art)).toEqual({
      source: CONSOLIDATION,
      focus: PHASE_SCENE_FOCUS.phase_consolidation,
    });
  });

  it("sem nenhuma arte de fase, as duas telas voltam à cena de celebração", () => {
    const art = { phase_building: null, phase_consolidation: null, celebration: CELEBRATION };
    const celebration = { source: CELEBRATION, focus: CELEBRATION_SCENE_FOCUS };

    expect(phaseChangeScene("building", art)).toEqual(celebration);
    expect(phaseChangeScene("consolidation", art)).toEqual(celebration);
  });

  it("no registro atual, a consolidação usa a arte dela ou, sem ela, a da construção", () => {
    expect(phaseChangeScene("consolidation").source).toBe(
      EXTRA_ART.phase_consolidation ?? EXTRA_ART.phase_building ?? EXTRA_ART.celebration,
    );
    expect(phaseChangeScene("building").source).toBe(EXTRA_ART.phase_building ?? EXTRA_ART.celebration);
  });
});

describe("fundo do fim do ciclo", () => {
  it("usa a arte do fim do ciclo", () => {
    expect(cycleEndScene({ cycle_end: CYCLE_END, celebration: CELEBRATION })).toEqual({
      source: CYCLE_END,
      focus: PHASE_SCENE_FOCUS.cycle_end,
    });
  });

  it("sem a arte, volta à cena de celebração", () => {
    expect(cycleEndScene({ cycle_end: null, celebration: CELEBRATION })).toEqual({
      source: CELEBRATION,
      focus: CELEBRATION_SCENE_FOCUS,
    });
  });

  it("no registro atual, usa a arte do fim do ciclo ou, sem ela, a de celebração", () => {
    expect(cycleEndScene().source).toBe(EXTRA_ART.cycle_end ?? EXTRA_ART.celebration);
  });
});
