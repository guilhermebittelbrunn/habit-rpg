import { useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { questScene, questSceneFocus } from "@/features/illustrations/scenes";
import { usePlanText } from "@/features/onboarding/usePlanText";
import { leaveTo } from "@/features/quest/leave";
import { QuestMonthCard } from "@/features/quest/QuestMonthCard";
import { QuestWeekGoals } from "@/features/quest/QuestWeekGoals";
import { StatLine } from "@/features/quest/StatLine";
import { useQuestHistory } from "@/features/quest/useQuestHistory";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { HeroScreen } from "@/ui/components/HeroScreen";
import { IconButton } from "@/ui/components/IconButton";
import { SceneHero } from "@/ui/components/Scene";
import { Screen } from "@/ui/components/Screen";
import { ChevronLeftIcon } from "@/ui/icons/ChevronIcons";
import { colors, space } from "@/ui/tokens";

export default function QuestHistoryScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ questId: string }>();
  const questId = params.questId ?? "";
  const today = useCurrentDate();
  const data = useQuestHistory(questId, today);
  const planText = usePlanText();

  const leave = () => leaveTo({ pathname: "/quest/[questId]", params: { questId } });

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "not_found") {
    return (
      <Screen>
        <AppText tone="muted">{t("quest.detail.notFound")}</AppText>
        <Button variant="secondary" label={t("common.back")} onPress={() => leaveTo("/today")} />
      </Screen>
    );
  }

  const { history } = data;
  const { rate } = history;
  const name = planText.questName(data.questId);

  return (
    <HeroScreen
      hero={<SceneHero source={questScene(data.questId)} focus={questSceneFocus(data.questId)} />}
      overlay={
        <IconButton backdrop accessibilityLabel={t("common.back")} onPress={leave}>
          <ChevronLeftIcon color={colors.text} />
        </IconButton>
      }
    >
      <View style={styles.titles}>
        <AppText variant="label" tone="muted" style={styles.upper}>
          {t("quest.history.eyebrow")}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {name}
        </AppText>
      </View>
      <StatLine
        cells={[
          { key: "done", label: t("quest.history.done"), value: String(history.calendar.done) },
          {
            key: "rate",
            label: t("quest.history.rate"),
            value:
              rate.percent === null
                ? t("quest.history.rateNone")
                : t("quest.history.rateValue", { percent: rate.percent }),
            accessibilityLabel:
              rate.percent === null
                ? t("quest.history.rateNoneA11y")
                : t("quest.history.rateA11y", { percent: rate.percent }),
          },
          { key: "streak", label: t("quest.history.streak"), value: String(history.streak) },
        ]}
      />
      <QuestMonthCard months={history.months} initialMonth={data.initialMonth} />
      <QuestWeekGoals questId={data.questId} display={data.goalDisplay} weeks={history.weeks} />
    </HeroScreen>
  );
}

const styles = StyleSheet.create({
  titles: { gap: space[1] },
  upper: { textTransform: "uppercase" },
});
