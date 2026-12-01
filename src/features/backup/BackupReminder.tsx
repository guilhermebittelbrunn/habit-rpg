import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { BackupReminder as Reminder } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { PressableScale } from "@/ui/components/PressableScale";
import { colors, MIN_TOUCH_SIZE, radius, space } from "@/ui/tokens";

export interface BackupReminderProps {
  reminder: Reminder;
  onOpen(): void;
}

export function BackupReminder({ reminder, onOpen }: BackupReminderProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <AppText variant="small" tone="muted" style={styles.text}>
        {reminder.lastBackupOn === null
          ? t("today.backupReminder.never")
          : t("today.backupReminder.since", { count: reminder.daysSince })}
      </AppText>
      <PressableScale
        onPress={onOpen}
        accessibilityRole="link"
        accessibilityLabel={t("today.backupReminder.open")}
        style={styles.link}
        pressedStyle={styles.pressed}
      >
        <AppText variant="label" tone="accent" style={styles.linkLabel}>
          {t("today.backupReminder.open")}
        </AppText>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[2],
    paddingVertical: space[1],
    paddingLeft: space[4],
    paddingRight: space[2],
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  text: { flex: 1, minWidth: 0 },
  link: {
    minHeight: MIN_TOUCH_SIZE,
    justifyContent: "center",
    paddingHorizontal: space[2],
    borderRadius: radius.sm,
  },
  pressed: { backgroundColor: colors.raised },
  linkLabel: { textTransform: "uppercase" },
});
