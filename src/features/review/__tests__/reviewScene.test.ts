import { describe, expect, it } from "vitest";
import { COMPANION_ART, COMPANION_SCENE_FOCUS } from "../../illustrations/companionArt";
import { EXTRA_ART, EXTRA_SCENE_FOCUS, QUEST_SCENE_FOCUS, QUEST_SCENES } from "../../illustrations/scenes";
import { REVIEW_SCENE_QUEST, reviewIntroScene } from "../reviewScene";

describe("cena da abertura da revisão", () => {
  it("a abertura da revisão mostra a Brasa dormindo no caderno", () => {
    expect(reviewIntroScene()).toEqual({
      source: COMPANION_ART.companion_notebook,
      focus: COMPANION_SCENE_FOCUS.companion_notebook,
    });
  });

  it("sem o caderno da Brasa, a abertura usa a arte própria da revisão", () => {
    expect(reviewIntroScene(EXTRA_ART, {})).toEqual({
      source: EXTRA_ART.review_intro,
      focus: EXTRA_SCENE_FOCUS.review_intro,
    });
    expect(reviewIntroScene(EXTRA_ART, { companion_notebook: null }).source).toBe(EXTRA_ART.review_intro);
  });

  it("sem as duas artes, a abertura usa a cena de planejar o dia", () => {
    expect(REVIEW_SCENE_QUEST).toBe("plan_day");
    expect(reviewIntroScene({}, {})).toEqual({
      source: QUEST_SCENES.plan_day,
      focus: QUEST_SCENE_FOCUS.plan_day,
    });
    expect(reviewIntroScene({ review_intro: null }, {}).source).toBe(QUEST_SCENES.plan_day);
  });
});
