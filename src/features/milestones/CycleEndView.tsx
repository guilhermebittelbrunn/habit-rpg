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
  SectionLabel,
  StatTile,
  space,
} from "@/ui";
import { CommitmentCard } from "../insight/CommitmentCard";
import { cycleEndScene } from "./phaseScene";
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
  const scene = cycleEndScene();
  const canCarry = summary.inProgress.length > 0;
  const busy = carrying || starting;
  const shownError = carryErrorCode ?? errorCode;

  return (
    <CelebrationScreen
      backdrop={<CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" />}
      align="start"
      eyebrow={text.cycleEyebrow}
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
    >
      <View style={styles.tiles}>
        <StatTile label={text.levelLabel} value={String(summary.level)} />
        <StatTile label={text.doneLabel} value={String(summary.done)} />
        <StatTile label={text.formedLabel} value={String(summary.formed.length)} tone="gold" />
      </View>
      {summary.commitment ? <CommitmentCard commitment={summary.commitment} /> : null}
      <Card>
        <SectionLabel>{canCarry ? text.carryLabel : text.inProgressLabel}</SectionLabel>
        {summary.inProgress.length === 0 ? (
          <AppText tone="muted">{text.inProgressEmpty}</AppText>
        ) : (
          summary.inProgress.map((quest) => (
            <AppText key={quest.questId}>{text.inProgressItem(quest)}</AppText>
          ))
        )}
      </Card>
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", gap: space[2] },
});
