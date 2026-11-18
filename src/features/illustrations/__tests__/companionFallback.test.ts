import { describe, expect, it } from "vitest";
import { COMPANION_STAGES } from "@/engine/types";
import { dayCompleteScene } from "../../celebrations/dayCompleteScene";
import { reviewIntroScene } from "../../review/reviewScene";
import { COMPANION_ART, type CompanionArtSources, companionPortrait, companionSpirit } from "../companionArt";
import { CELEBRATION_SCENE_FOCUS, EXTRA_ART, extraScene, rescueNoticeScene } from "../scenes";
import { rescueArt, VICE_ART } from "../viceArt";

const NO_COMPANION_ART: CompanionArtSources = Object.fromEntries(
  Object.keys(COMPANION_ART).map((name) => [name, null]),
);

describe("sem nenhuma arte do companheiro, cada tela fica como antes", () => {
  it("o Perfil não tem retrato em nenhum estágio, então o card não aparece", () => {
    expect(COMPANION_STAGES.map((stage) => companionPortrait(stage, NO_COMPANION_ART))).toEqual([
      null,
      null,
      null,
    ]);
  });

  it("o resgate de quest comum volta à arte de resgate e o de vício mantém a recaída", () => {
    expect(rescueArt("water", null, VICE_ART, EXTRA_ART, NO_COMPANION_ART)).toEqual(
      rescueNoticeScene("water"),
    );
    expect(rescueArt("water", null, VICE_ART, EXTRA_ART, NO_COMPANION_ART).source).toBe(EXTRA_ART.rescue);
    expect(rescueArt("no_porn", "porn", VICE_ART, EXTRA_ART, NO_COMPANION_ART).source).toBe(
      VICE_ART.vice_relapse,
    );
  });

  it("a revisão abre com a arte própria dela", () => {
    expect(reviewIntroScene(EXTRA_ART, NO_COMPANION_ART)).toEqual(extraScene("review_intro"));
  });

  it("o dia completo volta à cena de celebração", () => {
    expect(dayCompleteScene(EXTRA_ART, NO_COMPANION_ART)).toEqual({
      source: EXTRA_ART.celebration,
      focus: CELEBRATION_SCENE_FOCUS,
    });
  });

  it("nível e marco ficam sem o espírito", () => {
    expect(companionSpirit(NO_COMPANION_ART)).toBeNull();
  });
});
