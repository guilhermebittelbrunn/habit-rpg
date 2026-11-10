import { useTranslation } from "react-i18next";
import { DAILY_REMINDER_WEEKS, RESCUE_AFTER_MISSES } from "@/engine/constants";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import type { ReminderPermission } from "./scheduler";
import type { ReminderSyncResult } from "./syncReminders";

export interface ReminderPermissionCardProps {
  permission: ReminderPermission | null;
  sync: ReminderSyncResult | null;
  isRequesting: boolean;
  canOpenSystemSettings: boolean;
  onEnable: () => void;
  onOpenSystemSettings: () => void;
}

export function ReminderPermissionCard({
  permission,
  sync,
  isRequesting,
  canOpenSystemSettings,
  onEnable,
  onOpenSystemSettings,
}: ReminderPermissionCardProps) {
  const { t } = useTranslation();

  function statusText(): string | null {
    if (permission === "undetermined") return t("settings.reminders.status.undetermined");
    if (permission === "denied") return t("settings.reminders.status.denied");
    if (permission === "unavailable") return t("settings.reminders.status.unavailable");
    if (permission !== "granted") return null;
    if (sync?.status === "no_program") return t("settings.reminders.status.noProgram");
    if (sync?.status === "scheduled") return t("settings.reminders.status.scheduled", { count: sync.count });
    return null;
  }

  const status = statusText();

  return (
    <Card>
      <SectionLabel>{t("settings.reminders.label")}</SectionLabel>
      <AppText tone="muted">
        {t("settings.reminders.explanation", { weeks: DAILY_REMINDER_WEEKS, misses: RESCUE_AFTER_MISSES })}
      </AppText>
      {status ? <AppText variant="bodyStrong">{status}</AppText> : null}
      {permission === "undetermined" ? (
        <Button label={t("settings.reminders.enable")} loading={isRequesting} onPress={onEnable} />
      ) : null}
      {permission === "denied" && canOpenSystemSettings ? (
        <Button
          variant="secondary"
          label={t("settings.reminders.openSystemSettings")}
          onPress={onOpenSystemSettings}
        />
      ) : null}
      {sync?.status === "error" ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${sync.errorCode}`)}
        </AppText>
      ) : null}
    </Card>
  );
}
