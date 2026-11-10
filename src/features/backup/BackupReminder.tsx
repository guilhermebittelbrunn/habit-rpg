import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { BackupReminder as Reminder } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { colors, radius, space } from "@/ui/tokens";

export interface BackupReminderProps {
  reminder: Reminder;
  onOpen(): void;
}

export function BackupReminder({ reminder, onOpen }: BackupReminderProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <AppText variant="bodyStrong">
        {reminder.lastBackupOn === null
          ? t("today.backupReminder.never")
          : t("today.backupReminder.since", { count: reminder.daysSince })}
      </AppText>
      <AppText tone="muted">{t("today.backupReminder.body")}</AppText>
      <Button variant="secondary" label={t("today.backupReminder.open")} onPress={onOpen} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: space[2],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
});
