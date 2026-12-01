import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { COMMITMENT_MIN_RATE, PROGRAM_DAYS } from "@/engine/constants";
import type { LocalDate } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import { calendarDate } from "../insight/useInsightText";
import { LONG_DATE_FORMAT } from "./journeyDates";

const PERCENT = 100;

export interface CommitmentPledgeCardProps {
  /** Day 66 of the program. */
  endDate: LocalDate;
}

export function CommitmentPledgeCard({ endDate }: CommitmentPledgeCardProps) {
  const { t } = useTranslation();

  return (
    <Card style={styles.card}>
      <SectionLabel>{t("contract.commitmentLabel", { days: PROGRAM_DAYS })}</SectionLabel>
      <AppText variant="heading">
        {t("contract.commitmentText", {
          percent: Math.round(COMMITMENT_MIN_RATE * PERCENT),
          date: calendarDate(endDate),
          formatParams: { date: LONG_DATE_FORMAT },
        })}
      </AppText>
      <AppText tone="muted">{t("contract.commitmentHow")}</AppText>
      <AppText variant="small" tone="muted">
        {t("contract.commitmentNote")}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: space[5], gap: space[3] },
});
