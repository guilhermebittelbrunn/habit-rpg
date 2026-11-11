import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import type { BackupReminder as Reminder } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { colors, MIN_TOUCH_SIZE, PRESSED_OPACITY, radius, space } from "@/ui/tokens";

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
      <Pressable
        onPress={onOpen}
        accessibilityRole="link"
        accessibilityLabel={t("today.backupReminder.open")}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <AppText variant="label" style={styles.linkLabel}>
          {t("today.backupReminder.open")}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[2] + 2,
    paddingVertical: space[1],
    paddingHorizontal: space[3],
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.border,
  },
  text: { flex: 1 },
  link: { minHeight: MIN_TOUCH_SIZE, justifyContent: "center" },
  linkLabel: { textTransform: "uppercase" },
  pressed: { opacity: PRESSED_OPACITY },
});
