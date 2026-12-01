import { describe, expect, it } from "vitest";
import { CELEBRATION_SCENE_FOCUS, PHASE_SCENE_FOCUS } from "../../illustrations/scenes";
import { dayOpeningScene } from "../dayOpeningScene";

const FOUNDATION = { uri: "phase_foundation.webp" };
const BUILDING = { uri: "phase_building.webp" };
const CYCLE_END = { uri: "cycle_end.webp" };
const CELEBRATION = { uri: "celebration.webp" };

const ALL_ART = {
  phase_foundation: FOUNDATION,
  phase_building: BUILDING,
  phase_consolidation: null,
  cycle_end: CYCLE_END,
  celebration: CELEBRATION,
};

describe("arte da abertura do dia", () => {
  it("a fundação usa a arte da fundação", () => {
    expect(dayOpeningScene("foundation", ALL_ART)).toEqual({
      source: FOUNDATION,
      focus: PHASE_SCENE_FOCUS.phase_foundation,
    });
  });

  it("a consolidação sem arte própria usa a da construção", () => {
    expect(dayOpeningScene("consolidation", ALL_ART)).toEqual({
      source: BUILDING,
      focus: PHASE_SCENE_FOCUS.phase_building,
    });
  });

  it("depois do último dia, a arte do fim do ciclo", () => {
    expect(dayOpeningScene("after", ALL_ART)).toEqual({
      source: CYCLE_END,
      focus: PHASE_SCENE_FOCUS.cycle_end,
    });
  });

  it("sem a arte da fundação, a abertura fica lisa", () => {
    expect(dayOpeningScene("foundation", { ...ALL_ART, phase_foundation: null }).source).toBeNull();
  });

  it("sem nenhuma arte de fase, a construção volta à cena de celebração", () => {
    const art = { ...ALL_ART, phase_building: null };

    expect(dayOpeningScene("building", art)).toEqual({ source: CELEBRATION, focus: CELEBRATION_SCENE_FOCUS });
  });
});
