import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { PROGRAM_DAYS } from "@/engine/constants";
import type { LocalDate } from "@/engine/types";
import { DEFAULT_SCENE_FOCUS, onboardingScene } from "@/features/illustrations/scenes";
import { calendarDate } from "@/features/insight/useInsightText";
import { routeAfterOnboarding } from "@/features/onboarding/afterOnboarding";
import { JourneyAttributesCard } from "@/features/onboarding/JourneyAttributesCard";
import { SHORT_DATE_FORMAT, SPOKEN_DATE_FORMAT } from "@/features/onboarding/journeyDates";
import { LanguageToggle } from "@/features/onboarding/LanguageToggle";
import { OnboardingError } from "@/features/onboarding/OnboardingError";
import { OnboardingLoading } from "@/features/onboarding/OnboardingLoading";
import { StartDatePicker } from "@/features/onboarding/StartDatePicker";
import { useConfirmOnboarding } from "@/features/onboarding/useConfirmOnboarding";
import { useJourneySummary } from "@/features/onboarding/useJourneySummary";
import { WeekOneCard } from "@/features/onboarding/WeekOneCard";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { HeroScreen } from "@/ui/components/HeroScreen";
import { Reveal } from "@/ui/components/Reveal";
import { SceneHero } from "@/ui/components/Scene";
import { StatTile } from "@/ui/components/StatTile";
import { space } from "@/ui/tokens";

export default function JourneySummaryScreen() {
  const { t } = useTranslation();
  const journey = useJourneySummary();
  const confirmation = useConfirmOnboarding();

  if (journey.status === "loading") return <OnboardingLoading scene="plan" />;
  if (journey.status === "error")
    return <OnboardingError errorCode={journey.errorCode} onRetry={journey.retry} />;

  const { summary, today } = journey;
  const format = (date: LocalDate, options: Intl.DateTimeFormatOptions) =>
    t("journeySummary.date", { date: calendarDate(date), formatParams: { date: options } });
  const start = format(summary.startDate, SHORT_DATE_FORMAT);

  async function handleConfirm() {
    if (journey.status !== "ready") return;
    if (await confirmation.confirm(journey.inputs, journey.selection, summary.startDate)) {
      if (router.canDismiss()) router.dismissAll();
      router.replace(routeAfterOnboarding());
    }
  }

  const footer = (
    <>
      {confirmation.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${confirmation.errorCode}`)}
        </AppText>
      ) : null}
      <Button
        label={
          summary.startDate === today
            ? t("journeySummary.startToday")
            : t("journeySummary.startOn", { date: start })
        }
        loading={confirmation.isSaving}
        onPress={handleConfirm}
      />
    </>
  );

  return (
    <HeroScreen
      hero={<SceneHero source={onboardingScene("plan")} focus={DEFAULT_SCENE_FOCUS} />}
      overlay={
        <View style={styles.toggle}>
          <LanguageToggle />
        </View>
      }
      footer={footer}
    >
      <Reveal index={0} style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          {t("journeySummary.title")}
        </AppText>
        <AppText tone="muted">{t("journeySummary.intro", { days: PROGRAM_DAYS })}</AppText>
      </Reveal>
      <Reveal index={1}>
        <View
          style={styles.dates}
          accessible
          accessibilityLabel={t("journeySummary.datesA11y", {
            start: format(summary.startDate, SPOKEN_DATE_FORMAT),
            day: PROGRAM_DAYS,
            end: format(summary.endDate, SPOKEN_DATE_FORMAT),
          })}
        >
          <StatTile label={t("journeySummary.day1Label")} value={start} />
          <StatTile
            label={t("journeySummary.endLabel", { day: PROGRAM_DAYS })}
            value={format(summary.endDate, SHORT_DATE_FORMAT)}
            tone="gold"
          />
        </View>
      </Reveal>
      <Reveal index={2}>
        <StartDatePicker
          options={journey.options}
          today={today}
          selected={summary.startDate}
          disabled={confirmation.isSaving}
          onSelect={journey.select}
        />
      </Reveal>
      <Reveal index={3}>
        <WeekOneCard startDate={summary.startDate} quests={summary.plan.quests} />
      </Reveal>
      <Reveal index={4}>
        <JourneyAttributesCard day1={summary.day1} projection={summary.projection} max={journey.scale} />
      </Reveal>
    </HeroScreen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space[2] },
  dates: { flexDirection: "row", gap: space[3] },
  toggle: { marginLeft: "auto" },
});
