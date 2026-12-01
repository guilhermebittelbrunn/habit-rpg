import { StyleSheet, View } from "react-native";
import type { DayCompleteSummary } from "@/engine/xp";
import {
  AppText,
  CelebrationBackdrop,
  CelebrationScreen,
  colors,
  FlameIcon,
  LevelBadge,
  LevelBar,
  space,
} from "@/ui";
import { StatLedger } from "@/ui/components/StatLedger";
import { dayCompleteScene } from "./dayCompleteScene";
import { useCelebrationText } from "./useCelebrationText";

export interface DayCompleteViewProps {
  summary: DayCompleteSummary;
  /** The level screen comes right after: the button leads to it. */
  nextLevel: number | null;
  leaving: boolean;
  onDone(): void;
}

export function DayCompleteView({ summary, nextLevel, leaving, onDone }: DayCompleteViewProps) {
  const text = useCelebrationText();
  const standing = { totalXp: summary.totalXp, progress: summary.level };
  const { levelXp, nextLevelXp } = summary.level;
  const scene = dayCompleteScene();

  return (
    <CelebrationScreen
      backdrop={<CelebrationBackdrop source={scene.source} focus={scene.focus} veil="day" />}
      align="start"
      eyebrow={text.dayEyebrow(summary.dayNumber, summary.totalDays)}
      eyebrowTone="accent"
      title={text.dayTitle}
      body={text.dayBody(summary.questCount)}
      action={{
        label: nextLevel !== null ? text.seeLevel(nextLevel) : text.continueLabel,
        onPress: onDone,
        disabled: leaving,
      }}
      entrance
    >
      <StatLedger
        stats={[
          {
            id: "xp",
            label: text.dayXpLabel,
            value: text.dayXpValue(summary.xp.total),
            tone: "gold",
            detail: text.dayXpSplit(summary.xp.quests, summary.xp.bonus),
          },
          {
            id: "streak",
            label: text.streakLabel,
            value: String(summary.streak),
            icon: <FlameIcon color={colors.accent} />,
            detail: text.streakUnit(summary.streak),
            accessibilityLabel: text.streakA11y(summary.streak),
          },
        ]}
        footer={
          <>
            <View style={styles.levelRow}>
              <LevelBadge level={summary.level.level} size="ring" />
              <View style={styles.levelBar}>
                <LevelBar
                  leftLabel={text.dayLevel(summary.level.level, nextLevel !== null)}
                  leftTone={nextLevel !== null ? "gold" : "muted"}
                  rightLabel={text.xpTotal(summary.totalXp)}
                  value={nextLevelXp > 0 ? levelXp / nextLevelXp : 0}
                  accessibilityLabel={text.levelA11y(standing)}
                />
              </View>
            </View>
            <AppText variant="small" tone="muted">
              {text.toNext(standing)}
            </AppText>
          </>
        }
      />
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  levelRow: { flexDirection: "row", alignItems: "center", gap: space[3] },
  levelBar: { flex: 1, minWidth: 0 },
});
