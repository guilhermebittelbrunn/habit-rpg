import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { SKIP_REASONS, type SkipReason } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Chip } from "@/ui/components/Chip";
import { space } from "@/ui/tokens";

export interface SkipReasonPickerProps {
  questName: string;
  disabled: boolean;
  onPick(reason: SkipReason | null): void;
  onCancel(): void;
}

export function SkipReasonPicker({ questName, disabled, onPick, onCancel }: SkipReasonPickerProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <AppText variant="label" tone="muted" style={styles.title}>
        {t("today.skip.title")}
      </AppText>
      <View style={styles.reasons}>
        {SKIP_REASONS.map((reason) => {
          const label = t(`today.skipReasons.${reason}`);
          return (
            <Chip
              key={reason}
              label={label}
              disabled={disabled}
              accessibilityLabel={t("today.skip.reasonA11y", { quest: questName, reason: label })}
              onPress={() => onPick(reason)}
            />
          );
        })}
      </View>
      <Button
        variant="secondary"
        label={t("today.skip.withoutReason")}
        disabled={disabled}
        onPress={() => onPick(null)}
      />
      <Button variant="secondary" label={t("today.skip.cancel")} disabled={disabled} onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[2] },
  title: { textTransform: "uppercase" },
  reasons: { flexDirection: "row", flexWrap: "wrap", gap: space[2] },
});
