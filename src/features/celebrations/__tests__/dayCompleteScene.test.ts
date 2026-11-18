import { describe, expect, it } from "vitest";
import { COMPANION_ART, COMPANION_SCENE_FOCUS } from "../../illustrations/companionArt";
import { CELEBRATION_SCENE_FOCUS, EXTRA_ART } from "../../illustrations/scenes";
import { dayCompleteScene } from "../dayCompleteScene";

describe("cena do dia completo", () => {
  it("o dia completo mostra o toque de punho com a Brasa", () => {
    expect(dayCompleteScene()).toEqual({
      source: COMPANION_ART.companion_fistbump,
      focus: COMPANION_SCENE_FOCUS.companion_fistbump,
    });
  });

  it("sem o toque de punho, volta à cena de celebração de antes", () => {
    expect(dayCompleteScene(EXTRA_ART, {})).toEqual({
      source: EXTRA_ART.celebration,
      focus: CELEBRATION_SCENE_FOCUS,
    });
    expect(dayCompleteScene(EXTRA_ART, { companion_fistbump: null }).source).toBe(EXTRA_ART.celebration);
  });

  it("sem nenhuma das duas artes, o fundo fica sem imagem", () => {
    expect(dayCompleteScene({}, {})).toEqual({ source: null, focus: CELEBRATION_SCENE_FOCUS });
  });
});
