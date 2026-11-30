import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { ListBlock, ListGroup, ListRow } from "@/ui/components/ListGroup";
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
  const loadingStatus = lastBackupAt === undefined;

  return (
    <ListGroup
      label={t("settings.backup.label")}
      footer={
        showSummary
          ? t("settings.backup.explanation")
          : [t("settings.backup.explanation"), t("settings.backup.importHint")]
      }
    >
      {loadingStatus ? null : (
        <ListBlock key="status">
          <AppText variant="bodyStrong">
            {lastBackupAt
              ? t("settings.backup.last", backupDates({ date: lastBackupAt }))
              : t("settings.backup.never")}
          </AppText>
        </ListBlock>
      )}
      {errorCode ? (
        <ListBlock key="error">
          <AppText tone="danger" accessibilityRole="alert">
            {t(`errors.${errorCode}`)}
          </AppText>
        </ListBlock>
      ) : null}
      {showSummary ? (
        <ListBlock key="summary">
          <ImportSummary
            exportedAt={new Date(preview.document.exportedAt)}
            file={preview.file}
            device={preview.device}
            isReplacing={importer.step === "replacing"}
            onConfirm={importer.confirm}
            onCancel={importer.cancel}
          />
        </ListBlock>
      ) : null}
      {showSummary ? null : (
        <ListRow
          key="export"
          tone="accent"
          label={t("settings.backup.export")}
          loading={exporter.isExporting}
          disabled={disabled || loadingStatus}
          haptic="light"
          onPress={exporter.exportBackup}
        />
      )}
      {showSummary ? null : (
        <ListRow
          key="import"
          label={t("settings.backup.import")}
          loading={importer.step === "picking"}
          disabled={disabled || loadingStatus}
          haptic="light"
          onPress={importer.choose}
        />
      )}
    </ListGroup>
  );
}
