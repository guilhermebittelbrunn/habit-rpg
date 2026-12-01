import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { MINIMAL_VERSION_WEEKS, RESCUE_AFTER_MISSES } from "@/engine/constants";
import type { Vice } from "@/engine/questionnaire";
import type { BoardQuest, QuestId } from "@/engine/types";
import { viceOfQuest } from "@/engine/xp";
import { extraScene } from "@/features/illustrations/scenes";
import { rescueArt } from "@/features/illustrations/viceArt";
import { AppText } from "@/ui/components/AppText";
import { Notice } from "@/ui/components/Notice";
import { SceneThumb } from "@/ui/components/Scene";
import { NOTICE_THUMB_SIZE, SQUARE_ART_ASPECT_RATIO, space } from "@/ui/tokens";
import type { FoundationBody } from "./foundationNotice";
import { useQuestText } from "./useQuestText";

export interface TodayNoticesProps {
  /** Quests that start a rescue today, still to do. */
  rescue: readonly BoardQuest[];
  /** Vices marked in the questionnaire. */
  vices: readonly Vice[];
  difficult: boolean;
  /** Today's check-in is open, so the difficult day can be undone. */
  canLeaveDifficult: boolean;
  leavingDifficult: boolean;
  pendingQuestId: QuestId | null;
  isSaving: boolean;
  onDoMinimal(questId: QuestId): void;
  onLeaveDifficult(): void;
}

/** Under the day's opening in the foundation phase: what the phase asks for, in plain text rather than a card. */
export function FoundationNote({ body }: { body: FoundationBody }) {
  const { t } = useTranslation();
  return (
    <View accessible style={styles.foundation}>
      <AppText variant="bodyStrong">{t("today.foundation.title")}</AppText>
      <AppText variant="small" tone="muted">
        {t(body === "minimal" ? "today.foundation.body" : "today.foundation.bodyNoMinimal", {
          weeks: MINIMAL_VERSION_WEEKS,
        })}
      </AppText>
    </View>
  );
}

/** The rescue of a quest missed in a row and the difficult day, each with the way out. */
export function TodayNotices({
  rescue,
  vices,
  difficult,
  canLeaveDifficult,
  leavingDifficult,
  pendingQuestId,
  isSaving,
  onDoMinimal,
  onLeaveDifficult,
}: TodayNoticesProps) {
  const { t } = useTranslation();
  const text = useQuestText();
  const hardDay = extraScene("hard_day");

  return (
    <>
      {rescue.map((quest) => {
        const name = text.name(quest);
        const scene = rescueArt(quest.questId, viceOfQuest(quest.questId, vices));
        // Square art (a vice's shadow) cut into a wide band would keep only a slice of the figure.
        const square = scene.aspectRatio === SQUARE_ART_ASPECT_RATIO;
        return (
          <Notice
            key={quest.questId}
            tone="accent"
            eyebrow={t("today.rescue.eyebrow", { quest: name })}
            title={t("today.rescue.body", { count: RESCUE_AFTER_MISSES, minimal: text.minimal(quest) })}
            scene={square ? undefined : scene}
            leading={
              square ? (
                <SceneThumb
                  source={scene.source}
                  focus={scene.focus}
                  aspectRatio={scene.aspectRatio}
                  size={NOTICE_THUMB_SIZE}
                />
              ) : undefined
            }
            action={{
              kind: "button",
              label: t("today.rescue.action"),
              accessibilityLabel: t("today.rescue.actionA11y", { quest: name }),
              loading: pendingQuestId === quest.questId,
              disabled: isSaving,
              onPress: () => onDoMinimal(quest.questId),
            }}
          />
        );
      })}
      {difficult ? (
        <Notice
          tone="accent"
          title={t("today.difficult.title")}
          body={t("today.difficult.body", { weeks: MINIMAL_VERSION_WEEKS })}
          scene={hardDay}
          action={
            canLeaveDifficult
              ? {
                  kind: "link",
                  label: t("today.difficult.backToNormal"),
                  loading: leavingDifficult,
                  onPress: onLeaveDifficult,
                }
              : undefined
          }
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  foundation: { gap: space[1] },
});
