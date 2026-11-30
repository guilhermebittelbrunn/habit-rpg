import { StyleSheet, View } from "react-native";
import type { BoardQuest, LocalDate, QuestWeekProgress } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { colors, space } from "@/ui/tokens";
import type { RelativeDay } from "../today/useSelectedDate";
import { type StatCell, StatLine } from "./StatLine";
import { useQuestDetailText } from "./useQuestDetailText";

export interface QuestDetailTilesProps {
  quest: BoardQuest;
  week: QuestWeekProgress | null;
  xp: number | null;
  relative: RelativeDay | null;
  date: LocalDate;
}

/**
 * The day's goal, the week's progress and the XP of a completion. The goal takes a line of its own: in the minimal
 * weeks it is a whole sentence, which a third of the width would cut.
 */
export function QuestDetailTiles({ quest, week, xp, relative, date }: QuestDetailTilesProps) {
  const text = useQuestDetailText();
  const dayLabel = text.dayLabel(relative, date);
  const dayValue = text.dayValue(quest);
  const cells: StatCell[] = [];
  if (week) {
    cells.push({
      key: "week",
      label: text.weekLabel(week),
      value: text.weekValue(week),
      accessibilityLabel: text.weekA11y(week),
    });
  }
  if (xp !== null) {
    cells.push({ key: "xp", label: text.xpLabel(quest), value: text.xpValue(xp), tone: "gold" });
  }

  return (
    <View style={styles.block}>
      <View accessible accessibilityLabel={`${dayLabel}: ${dayValue}`} style={styles.goal}>
        <AppText variant="label" tone="muted" style={styles.upper}>
          {dayLabel}
        </AppText>
        <AppText variant="heading">{dayValue}</AppText>
      </View>
      {cells.length > 0 ? (
        <>
          <View style={styles.rule} />
          <StatLine cells={cells} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[4] },
  goal: { gap: space[1] },
  upper: { textTransform: "uppercase" },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: colors.borderStrong },
});
