import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { CompletionRate, QuestId, RateStanding, WeekBreakdown } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { MeterRow, type MeterRowProps } from "@/ui/components/MeterRow";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import { useInsightText } from "./useInsightText";

export type WeekRatesCardProps =
  | { kind: "quests"; week: WeekBreakdown | null; onOpenQuest(questId: QuestId): void }
  | { kind: "pillars"; week: WeekBreakdown | null };

const toneOf: Record<RateStanding, NonNullable<MeterRowProps["tone"]>> = {
  advancing: "success",
  lowest: "accent",
  steady: "default",
};

interface Row extends CompletionRate {
  key: string;
  label: string;
  standing: RateStanding;
  onPress?(): void;
}

export function WeekRatesCard(props: WeekRatesCardProps) {
  const { t } = useTranslation();
  const text = useInsightText();
  const { week } = props;
  const quests = props.kind === "quests";

  const rows: Row[] = !week
    ? []
    : props.kind === "quests"
      ? week.quests.map((row) => ({
          ...row,
          key: row.questId,
          label: text.questName(row.questId),
          onPress: row.standing === "lowest" ? () => props.onOpenQuest(row.questId) : undefined,
        }))
      : week.pillars.map((row) => ({ ...row, key: row.pillar, label: t(`pillars.${row.pillar}`) }));

  const title = week
    ? t(quests ? "insight.week.questsLabel" : "insight.week.pillarsLabel", { week: week.weekNumber })
    : t(quests ? "insight.week.questsLabelEmpty" : "insight.week.pillarsLabelEmpty");

  return (
    <Card style={styles.block}>
      <View style={styles.head}>
        <SectionLabel>{title}</SectionLabel>
        {quests && rows.length > 0 ? (
          <AppText variant="small" tone="muted">
            {t("insight.week.note")}
          </AppText>
        ) : null}
      </View>
      {rows.length === 0 ? (
        <AppText tone="muted">{t(week ? "insight.week.noneScheduled" : "insight.week.empty")}</AppText>
      ) : (
        <View>
          {rows.map((row) => {
            const rowText = text.weekRow(row.label, row, quests ? "quest" : "pillar");
            return (
              <MeterRow
                key={row.key}
                label={row.label}
                value={row.scheduled > 0 ? row.done / row.scheduled : 0}
                valueText={rowText.value}
                accessibilityLabel={rowText.accessibilityLabel}
                tone={toneOf[row.standing]}
                onPress={row.onPress}
              />
            );
          })}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
  head: { gap: space[1] },
});
