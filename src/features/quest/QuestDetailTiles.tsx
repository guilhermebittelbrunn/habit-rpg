import { StyleSheet, View } from "react-native";
import type { BoardQuest, LocalDate, QuestWeekProgress } from "@/engine/types";
import { StatTile } from "@/ui/components/StatTile";
import { space } from "@/ui/tokens";
import type { RelativeDay } from "../today/useSelectedDate";
import { useQuestDetailText } from "./useQuestDetailText";

export interface QuestDetailTilesProps {
  quest: BoardQuest;
  week: QuestWeekProgress | null;
  xp: number | null;
  relative: RelativeDay | null;
  date: LocalDate;
}

/**
 * The day's goal, the week's progress and the XP of a completion. The goal takes a row of its own: in the minimal
 * weeks it is a whole sentence, which a third of the width would cut.
 */
export function QuestDetailTiles({ quest, week, xp, relative, date }: QuestDetailTilesProps) {
  const text = useQuestDetailText();

  return (
    <View style={styles.tiles}>
      <View style={styles.row}>
        <StatTile label={text.dayLabel(relative, date)} value={text.dayValue(quest)} />
      </View>
      {week || xp !== null ? (
        <View style={styles.row}>
          {week ? (
            <StatTile
              label={text.weekLabel(week)}
              value={text.weekValue(week)}
              accessibilityLabel={text.weekA11y(week)}
            />
          ) : null}
          {xp !== null ? <StatTile label={text.xpLabel(quest)} value={text.xpValue(xp)} tone="gold" /> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tiles: { gap: space[2] },
  row: { flexDirection: "row", gap: space[2] },
});
