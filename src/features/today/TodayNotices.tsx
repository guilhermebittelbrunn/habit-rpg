import { useTranslation } from "react-i18next";
import { FOUNDATION_LAST_DAY, MINIMAL_VERSION_WEEKS, RESCUE_AFTER_MISSES } from "@/engine/constants";
import type { BoardQuest, QuestId } from "@/engine/types";
import { extraScene, phaseArt, rescueNoticeScene } from "@/features/illustrations/scenes";
import { Notice } from "@/ui/components/Notice";
import { SceneThumb } from "@/ui/components/Scene";
import { NOTICE_THUMB_SIZE } from "@/ui/tokens";
import { useQuestText } from "./useQuestText";

export interface TodayNoticesProps {
  /** Quests that start a rescue today, still to do. */
  rescue: readonly BoardQuest[];
  difficult: boolean;
  /** Today's check-in is open, so the difficult day can be undone. */
  canLeaveDifficult: boolean;
  leavingDifficult: boolean;
  /** Today is in the foundation phase. */
  foundation: boolean;
  pendingQuestId: QuestId | null;
  isSaving: boolean;
  onDoMinimal(questId: QuestId): void;
  onLeaveDifficult(): void;
}

export function TodayNotices({
  rescue,
  difficult,
  canLeaveDifficult,
  leavingDifficult,
  foundation,
  pendingQuestId,
  isSaving,
  onDoMinimal,
  onLeaveDifficult,
}: TodayNoticesProps) {
  const { t } = useTranslation();
  const text = useQuestText();
  const hardDay = extraScene("hard_day");
  const foundationScene = phaseArt("phase_foundation");

  return (
    <>
      {rescue.map((quest) => {
        const name = text.name(quest);
        const scene = rescueNoticeScene(quest.questId);
        return (
          <Notice
            key={quest.questId}
            tone="accent"
            eyebrow={t("today.rescue.eyebrow", { quest: name })}
            title={t("today.rescue.body", { count: RESCUE_AFTER_MISSES, minimal: text.minimal(quest) })}
            leading={<SceneThumb source={scene.source} focus={scene.focus} size={NOTICE_THUMB_SIZE} />}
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
          leading={
            hardDay.source !== null ? (
              <SceneThumb source={hardDay.source} focus={hardDay.focus} size={NOTICE_THUMB_SIZE} />
            ) : undefined
          }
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
      {foundation ? (
        <Notice
          tone="gold"
          eyebrow={t("today.foundation.eyebrow", { last: FOUNDATION_LAST_DAY })}
          title={t("today.foundation.title")}
          body={t("today.foundation.body", { weeks: MINIMAL_VERSION_WEEKS })}
          leading={
            foundationScene.source !== null ? (
              <SceneThumb
                source={foundationScene.source}
                focus={foundationScene.focus}
                size={NOTICE_THUMB_SIZE}
              />
            ) : undefined
          }
        />
      ) : null}
    </>
  );
}
