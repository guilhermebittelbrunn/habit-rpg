import { useTranslation } from "react-i18next";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";

export interface ReviewReminderProps {
  weekNumber: number;
  /** The review can still wait until the end of today. */
  canDefer: boolean;
  onOpen(): void;
}

export function ReviewReminder({ weekNumber, canDefer, onOpen }: ReviewReminderProps) {
  const { t } = useTranslation();

  return (
    <Card tone="accent">
      <AppText variant="heading">{t("review.reminder.title", { week: weekNumber })}</AppText>
      {canDefer ? <AppText tone="muted">{t("review.reminder.body")}</AppText> : null}
      <Button label={t("review.reminder.open")} onPress={onOpen} compact />
    </Card>
  );
}
