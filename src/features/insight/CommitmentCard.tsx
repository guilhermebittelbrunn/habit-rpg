import { useTranslation } from "react-i18next";
import { PROGRAM_DAYS } from "@/engine/constants";
import type { CommitmentProgress } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { LONG_DATE_FORMAT } from "../onboarding/journeyDates";
import { calendarDate } from "./useInsightText";

const PERCENT = 100;

export interface CommitmentCardProps {
  commitment: CommitmentProgress;
}

export function CommitmentCard({ commitment }: CommitmentCardProps) {
  const { t } = useTranslation();
  const { percent, targetPercent: target, meetsTarget, finished } = commitment;
  const label = <SectionLabel>{t("insight.commitment.label", { days: PROGRAM_DAYS })}</SectionLabel>;

  if (percent === null) {
    return (
      <Card>
        {label}
        <AppText tone="muted">{t("insight.commitment.empty")}</AppText>
      </Card>
    );
  }

  if (finished) {
    return (
      <Card>
        {label}
        <AppText variant="bodyStrong">
          {meetsTarget
            ? t("insight.commitment.kept", { percent })
            : t("insight.commitment.missed", { percent, target })}
        </AppText>
      </Card>
    );
  }

  return (
    <Card>
      {label}
      <AppText variant="bodyStrong">{t("insight.commitment.value", { percent, target })}</AppText>
      <ProgressBar
        value={percent / PERCENT}
        tone={meetsTarget ? "gold" : "accent"}
        accessibilityLabel={t("insight.commitment.barA11y", { percent, target })}
      />
      <AppText variant="small" tone="muted">
        {t("insight.commitment.until", {
          date: calendarDate(commitment.endDate),
          formatParams: { date: LONG_DATE_FORMAT },
        })}
      </AppText>
    </Card>
  );
}
