import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { CycleSummary } from "@/engine/insight";
import type { ErrorCode } from "@/i18n/errors";
import {
  AppText,
  Button,
  Card,
  CelebrationBackdrop,
  CelebrationScreen,
  CHAPTER_COVER_HEIGHT,
  ChapterCover,
  colors,
  Reveal,
  SCREEN_GUTTER,
  SectionLabel,
  space,
} from "@/ui";
import { StatLedger } from "@/ui/components/StatLedger";
import { CommitmentCard } from "../insight/CommitmentCard";
import { cycleEndChapterCover, cycleEndScene } from "./phaseScene";
import { useMilestoneText } from "./useMilestoneText";

export interface CycleEndViewProps {
  summary: CycleSummary;
  /** Saving the next cycle with the quests in formation. */
  carrying: boolean;
  /** Failure to start the next cycle. */
  carryErrorCode: ErrorCode | null;
  onCarry(): void;
  starting: boolean;
  /** Failure to open the new questionnaire. */
  errorCode: ErrorCode | null;
  onStart(): void;
  onBack(): void;
}

export function CycleEndView({
  summary,
  carrying,
  carryErrorCode,
  onCarry,
  starting,
  errorCode,
  onStart,
  onBack,
}: CycleEndViewProps) {
  const { t } = useTranslation();
  const text = useMilestoneText();
  const cover = cycleEndChapterCover();
  const scene = cover === null ? cycleEndScene() : null;
  const canCarry = summary.inProgress.length > 0;
  const busy = carrying || starting;
  const shownError = carryErrorCode ?? errorCode;

  return (
    <CelebrationScreen
      backdrop={
        scene ? <CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" /> : null
      }
      heroMinHeight={cover ? CHAPTER_COVER_HEIGHT + COVER_SLOT_PADDING * 2 : undefined}
      hero={
        cover
          ? (hero) => (
              <Reveal style={styles.coverSlot}>
                <ChapterCover
                  source={cover.source}
                  focus={cover.focus}
                  aspectRatio={cover.aspectRatio}
                  maxHeight={hero.height - COVER_SLOT_PADDING * 2}
                />
              </Reveal>
            )
          : undefined
      }
      align="start"
      eyebrow={cover ? text.cycleChapterEyebrow : text.cycleEyebrow}
      eyebrowTone="gold"
      title={text.cycleTitle}
      body={text.cycleBody(summary.formed.length, canCarry)}
      action={
        canCarry
          ? { label: text.next, onPress: onCarry, variant: "gold", disabled: busy, loading: carrying }
          : { label: text.start, onPress: onStart, variant: "gold", disabled: busy, loading: starting }
      }
      afterAction={
        <>
          {shownError ? (
            <AppText tone="danger" accessibilityRole="alert">
              {t(`errors.${shownError}`)}
            </AppText>
          ) : null}
          <AppText variant="small" tone="muted">
            {canCarry ? text.nextNote : text.startNote}
          </AppText>
          {canCarry ? (
            <Button
              variant="ghost"
              label={text.redoFirst}
              accessibilityHint={text.redoFirstHint}
              disabled={busy}
              loading={starting}
              onPress={onStart}
            />
          ) : null}
          <Button variant="ghost" label={text.back} onPress={onBack} />
        </>
      }
      entrance
    >
      <StatLedger
        stats={[
          { id: "level", label: text.levelLabel, value: String(summary.level), tone: "gold" },
          { id: "done", label: text.doneLabel, value: String(summary.done) },
          { id: "formed", label: text.formedLabel, value: String(summary.formed.length), tone: "gold" },
        ]}
      />
      {summary.commitment ? <CommitmentCard commitment={summary.commitment} /> : null}
      <Card style={styles.list}>
        <SectionLabel>{canCarry ? text.carryLabel : text.inProgressLabel}</SectionLabel>
        {summary.inProgress.length === 0 ? (
          <AppText tone="muted">{text.inProgressEmpty}</AppText>
        ) : (
          summary.inProgress.map((quest, index) => (
            <View key={quest.questId} style={[styles.item, index > 0 && styles.divided]}>
              <AppText>{text.inProgressItem(quest)}</AppText>
            </View>
          ))
        )}
      </Card>
    </CelebrationScreen>
  );
}

const COVER_SLOT_PADDING = space[4];

const styles = StyleSheet.create({
  coverSlot: { alignSelf: "stretch", paddingHorizontal: SCREEN_GUTTER, paddingVertical: COVER_SLOT_PADDING },
  list: { gap: 0 },
  item: { paddingVertical: space[2] + 2 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
});
