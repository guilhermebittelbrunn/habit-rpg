import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { BackupContentSummary } from "@/data/backup";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { space } from "@/ui/tokens";
import { backupDates } from "./dateParams";

export interface ImportSummaryProps {
  exportedAt: Date;
  file: BackupContentSummary;
  device: BackupContentSummary;
  isReplacing: boolean;
  onConfirm(): void;
  onCancel(): void;
}

function CompletionLines({ summary }: { summary: BackupContentSummary }) {
  const { t } = useTranslation();
  return (
    <>
      <AppText>{t("settings.backup.summary.completions", { count: summary.completions })}</AppText>
      {summary.lastCompletionOn ? (
        <AppText tone="muted">
          {t("settings.backup.summary.lastCompletion", backupDates({ date: summary.lastCompletionOn }))}
        </AppText>
      ) : null}
    </>
  );
}

export function ImportSummary({
  exportedAt,
  file,
  device,
  isReplacing,
  onConfirm,
  onCancel,
}: ImportSummaryProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.block}>
        <AppText variant="smallStrong" tone="muted" accessibilityRole="header">
          {t("settings.backup.summary.fileTitle")}
        </AppText>
        <AppText variant="bodyStrong">
          {t("settings.backup.summary.exportedAt", backupDates({ date: exportedAt }))}
        </AppText>
        <AppText>{t("settings.backup.summary.cycles", { count: file.cycles })}</AppText>
        <AppText>
          {file.current
            ? t(
                "settings.backup.summary.current",
                backupDates({ start: file.current.startDate, end: file.current.endDate }),
              )
            : t("settings.backup.summary.noProgram")}
        </AppText>
        <CompletionLines summary={file} />
        <AppText>{t("settings.backup.summary.xp", { xp: file.totalXp })}</AppText>
      </View>
      <View style={styles.block}>
        <AppText variant="smallStrong" tone="muted" accessibilityRole="header">
          {t("settings.backup.summary.deviceTitle")}
        </AppText>
        <CompletionLines summary={device} />
      </View>
      <AppText>{t("settings.backup.summary.warning")}</AppText>
      <Button
        variant="danger"
        label={t("settings.backup.summary.confirm")}
        loading={isReplacing}
        onPress={onConfirm}
      />
      <Button
        variant="secondary"
        label={t("settings.backup.summary.cancel")}
        disabled={isReplacing}
        onPress={onCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[4] },
  block: { gap: space[1] },
});
