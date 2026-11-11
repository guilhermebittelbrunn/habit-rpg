import { StyleSheet, View } from "react-native";
import type { DayCompleteSummary } from "@/engine/xp";
import {
  AppText,
  Card,
  CelebrationBackdrop,
  CelebrationScreen,
  colors,
  FlameIcon,
  hiddenFromAccessibility,
  LevelBadge,
  LevelBar,
  StatTile,
  space,
} from "@/ui";
import { CELEBRATION_SCENE_FOCUS, celebrationScene } from "../illustrations/scenes";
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

  return (
    <CelebrationScreen
      backdrop={
        <CelebrationBackdrop source={celebrationScene()} focus={CELEBRATION_SCENE_FOCUS} veil="day" />
      }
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
    >
      <View style={styles.tiles}>
        <StatTile label={text.dayXpLabel} value={text.dayXpValue(summary.xp.total)} tone="gold">
          <AppText variant="small" tone="muted">
            {text.dayXpSplit(summary.xp.quests, summary.xp.bonus)}
          </AppText>
        </StatTile>
        <StatTile
          label={text.streakLabel}
          value={String(summary.streak)}
          accessibilityLabel={text.streakA11y(summary.streak)}
          icon={<FlameIcon color={colors.accent} />}
        >
          {/* The tile's own label already reads the unit. */}
          <AppText variant="small" tone="muted" {...hiddenFromAccessibility}>
            {text.streakUnit(summary.streak)}
          </AppText>
        </StatTile>
      </View>
      <Card>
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
      </Card>
    </CelebrationScreen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", gap: space[2] },
  levelRow: { flexDirection: "row", alignItems: "center", gap: space[3] },
  levelBar: { flex: 1, minWidth: 0 },
});
