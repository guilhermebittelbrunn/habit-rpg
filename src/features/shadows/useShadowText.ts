import { useTranslation } from "react-i18next";
import type { Vice } from "@/engine/questionnaire";
import { SHADOW_STAGES, type ShadowChange, type ViceShadow } from "@/engine/types";

export interface ShadowLine {
  text: string;
  /** The shadow lost strength during the week. */
  weaker: boolean;
}

export interface ShadowText {
  /** "sombra do álcool": lower case, to sit inside a sentence. */
  name(vice: Vice): string;
  stage(shadow: ViceShadow): string;
  /** How many more in a row reach the next stage; at the last stage, when the shadow is gone. */
  progress(shadow: ViceShadow): string;
  /** What weakens the shadow, telling apart the quests that replace the vice instead of avoiding it. */
  how(vice: Vice): string;
  reviewLine(change: ShadowChange): ShadowLine;
}

export function useShadowText(): ShadowText {
  const { t } = useTranslation();
  const name = (vice: Vice) => t(`shadows.name.${vice}`);

  return {
    name,
    stage: (shadow) => t(`shadows.stage.${shadow.stage}`),
    progress: (shadow) => {
      if (shadow.toNextStage === null) return t("shadows.last");
      return t(shadow.stage === "strong" ? "shadows.toWeak" : "shadows.toFading", {
        count: shadow.toNextStage,
      });
    },
    how: (vice) => t(`shadows.how.${vice}`),
    reviewLine: (change) => {
      const weaker = SHADOW_STAGES.indexOf(change.to) > SHADOW_STAGES.indexOf(change.from);
      const key = weaker ? (change.to === "fading" ? "fading" : "weak") : "stronger";
      return { text: t(`review.shadow.${key}`, { shadow: name(change.vice) }), weaker };
    },
  };
}
