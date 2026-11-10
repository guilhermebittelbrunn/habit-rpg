import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { colors, radius, space } from "@/ui/tokens";

export interface ReviewReminderProps {
  weekNumber: number;
  /** The review can still wait until the end of today. */
  canDefer: boolean;
  onOpen(): void;
}

export function ReviewReminder({ weekNumber, canDefer, onOpen }: ReviewReminderProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <AppText variant="bodyStrong">{t("review.reminder.title", { week: weekNumber })}</AppText>
      {canDefer ? <AppText tone="muted">{t("review.reminder.body")}</AppText> : null}
      <Button label={t("review.reminder.open")} onPress={onOpen} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
  },
});
