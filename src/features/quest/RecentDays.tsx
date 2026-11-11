import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { RECENT_QUEST_DAYS } from "@/engine/constants";
import type { RecentQuestDay } from "@/engine/types";
import { CalendarGrid } from "@/ui/components/CalendarGrid";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { RECENT_DAY_CELL_SIZE, space } from "@/ui/tokens";
import { useQuestDetailText } from "./useQuestDetailText";

export interface RecentDaysProps {
  recent: readonly RecentQuestDay[];
  done: number;
  missed: number;
}

/** One row of the last days; days outside the program stay empty. */
export function RecentDays({ recent, done, missed }: RecentDaysProps) {
  const { t } = useTranslation();
  const text = useQuestDetailText();

  return (
    <View style={styles.section}>
      <SectionLabel>{t("quest.detail.recentLabel", { days: RECENT_QUEST_DAYS })}</SectionLabel>
      <CalendarGrid
        columnLabels={text.weekdays(recent.map((day) => day.date))}
        cellMaxSize={RECENT_DAY_CELL_SIZE}
        rows={[
          {
            key: "recent",
            accessibilityLabel: text.recentA11y(done, missed),
            cells: recent.map((day) => (day.status ? { key: day.date, state: day.status } : null)),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[2] },
});
