import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet } from "react-native";
import type { QuestId } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { ChevronRightIcon } from "@/ui/icons/ChevronIcons";
import { colors, MIN_TOUCH_SIZE, PRESSED_OPACITY, space } from "@/ui/tokens";
import { useInsightText } from "./useInsightText";

export interface QuestHistoryLinksProps {
  questIds: readonly QuestId[];
  onOpen(questId: QuestId): void;
}

export function QuestHistoryLinks({ questIds, onOpen }: QuestHistoryLinksProps) {
  const { t } = useTranslation();
  const text = useInsightText();

  return (
    <Card>
      <SectionLabel>{t("insight.history.label")}</SectionLabel>
      {questIds.map((questId) => {
        const name = text.questName(questId);
        return (
          <Pressable
            key={questId}
            role="link"
            accessibilityLabel={t("insight.history.pickA11y", { quest: name })}
            onPress={() => onOpen(questId)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <AppText style={styles.name}>{name}</AppText>
            <ChevronRightIcon color={colors.textMuted} />
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: MIN_TOUCH_SIZE, flexDirection: "row", alignItems: "center", gap: space[2] },
  name: { flex: 1 },
  pressed: { opacity: PRESSED_OPACITY },
});
