import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { STREAK_FORGIVE_AFTER } from "@/engine/constants";
import { SKIP_REASONS, type SkipReason } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Chip } from "@/ui/components/Chip";
import { Sheet } from "@/ui/components/Sheet";
import { colors, radius, space } from "@/ui/tokens";

export interface SkipSheetProps {
  visible: boolean;
  questName: string;
  /** The minimal version in words, for the shortcut that completes the quest instead. */
  minimal: string;
  disabled: boolean;
  onSkip(reason: SkipReason | null): void;
  onDoMinimal(): void;
  onClose(): void;
}

export function SkipSheet({
  visible,
  questName,
  minimal,
  disabled,
  onSkip,
  onDoMinimal,
  onClose,
}: SkipSheetProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState<SkipReason | null>(null);

  useEffect(() => {
    if (!visible) setReason(null);
  }, [visible]);

  return (
    <Sheet
      visible={visible}
      accessibilityLabel={t("today.quest.skipA11y", { quest: questName })}
      onClose={onClose}
    >
      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          {t("today.skipSheet.title", { quest: questName })}
        </AppText>
        <AppText tone="muted">{t("today.skipSheet.body")}</AppText>
      </View>
      <View
        style={styles.reasons}
        accessibilityRole="radiogroup"
        accessibilityLabel={t("today.skipSheet.reasonsA11y")}
      >
        {SKIP_REASONS.map((option) => (
          <Chip
            key={option}
            label={t(`today.skipReasons.${option}`)}
            selected={reason === option}
            accessibilityRole="radio"
            disabled={disabled}
            onPress={() => setReason((current) => (current === option ? null : option))}
          />
        ))}
      </View>
      <View style={styles.rule}>
        <AppText variant="small" tone="muted">
          {t("today.skipSheet.rule", { count: STREAK_FORGIVE_AFTER })}
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button
          variant="neutral"
          label={t("today.quest.skip")}
          disabled={disabled}
          onPress={() => onSkip(reason)}
        />
        <Button
          variant="ghostAccent"
          label={t("today.skipSheet.doMinimal", { minimal })}
          disabled={disabled}
          onPress={onDoMinimal}
        />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space[1] + 2 },
  reasons: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
  rule: { padding: space[3], borderRadius: radius.md, backgroundColor: colors.background },
  actions: { gap: space[2] },
});
