import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { Chip } from "@/ui/components/Chip";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";

export interface SuggestionCardProps {
  questName: string;
  reason: string;
  /** What the quest asks in its first week. */
  start: string;
  accepted: boolean;
  /** false when the quest is already the target of a swap. */
  available: boolean;
  disabled: boolean;
  onChange(accepted: boolean): void;
}

export function SuggestionCard({
  questName,
  reason,
  start,
  accepted,
  available,
  disabled,
  onChange,
}: SuggestionCardProps) {
  const { t } = useTranslation();
  const accept = t("review.suggestion.accept");
  const skip = t("review.suggestion.skip");

  return (
    <Card>
      <SectionLabel tone="accent">{t("review.suggestion.title")}</SectionLabel>
      <AppText variant="heading">{questName}</AppText>
      <AppText tone="muted">{reason}</AppText>
      <AppText>{start}</AppText>
      {available ? null : <AppText tone="muted">{t("review.suggestion.takenBySwap")}</AppText>}
      <View
        style={styles.chips}
        accessibilityRole="radiogroup"
        accessibilityLabel={t("review.suggestion.title")}
      >
        <Chip
          label={accept}
          selected={accepted}
          disabled={disabled || !available}
          accessibilityRole="radio"
          accessibilityLabel={t("review.swap.choiceA11y", { choice: accept, quest: questName })}
          onPress={() => onChange(true)}
        />
        <Chip
          label={skip}
          selected={!accepted}
          disabled={disabled}
          accessibilityRole="radio"
          accessibilityLabel={t("review.swap.choiceA11y", { choice: skip, quest: questName })}
          onPress={() => onChange(false)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
