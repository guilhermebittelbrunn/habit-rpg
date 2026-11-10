import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { backupDates } from "./dateParams";
import { ImportSummary } from "./ImportSummary";
import type { ExportBackup } from "./useExportBackup";
import type { ImportBackup } from "./useImportBackup";

export interface BackupCardProps {
  /** undefined while loading; null without any backup on this device. */
  lastBackupAt: Date | null | undefined;
  exporter: ExportBackup;
  importer: ImportBackup;
  /** Another backup operation is running. */
  disabled: boolean;
}

export function BackupCard({ lastBackupAt, exporter, importer, disabled }: BackupCardProps) {
  const { t } = useTranslation();
  const { preview } = importer;
  const showSummary = preview !== null && (importer.step === "summary" || importer.step === "replacing");
  const errorCode = exporter.errorCode ?? importer.errorCode;

  return (
    <Card>
      <SectionLabel>{t("settings.backup.label")}</SectionLabel>
      <AppText tone="muted">{t("settings.backup.explanation")}</AppText>
      {lastBackupAt === undefined ? null : (
        <AppText variant="bodyStrong">
          {lastBackupAt
            ? t("settings.backup.last", backupDates({ date: lastBackupAt }))
            : t("settings.backup.never")}
        </AppText>
      )}
      {errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${errorCode}`)}
        </AppText>
      ) : null}
      {showSummary ? (
        <ImportSummary
          exportedAt={new Date(preview.document.exportedAt)}
          file={preview.file}
          device={preview.device}
          isReplacing={importer.step === "replacing"}
          onConfirm={importer.confirm}
          onCancel={importer.cancel}
        />
      ) : (
        <>
          <Button
            label={t("settings.backup.export")}
            loading={exporter.isExporting}
            disabled={disabled || lastBackupAt === undefined}
            onPress={exporter.exportBackup}
          />
          <AppText tone="muted">{t("settings.backup.importHint")}</AppText>
          <Button
            variant="secondary"
            label={t("settings.backup.import")}
            loading={importer.step === "picking"}
            disabled={disabled || lastBackupAt === undefined}
            onPress={importer.choose}
          />
        </>
      )}
    </Card>
  );
}
