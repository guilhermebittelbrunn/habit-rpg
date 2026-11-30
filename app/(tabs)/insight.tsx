import { type Href, router } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { AttributeCard } from "@/features/insight/AttributeCard";
import { CommitmentCard } from "@/features/insight/CommitmentCard";
import { ConsistencyCard } from "@/features/insight/ConsistencyCard";
import { QuestHistoryLinks } from "@/features/insight/QuestHistoryLinks";
import { useInsight } from "@/features/insight/useInsight";
import { WeekRatesCard } from "@/features/insight/WeekRatesCard";
import { JourneyCard } from "@/features/journey/JourneyCard";
import { useMilestoneText } from "@/features/milestones/useMilestoneText";
import { AppText } from "@/ui/components/AppText";
import { Screen } from "@/ui/components/Screen";
import { REPEAT_PRESS_GUARD_MS } from "@/ui/tokens";

export default function InsightScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useInsight(today);
  const milestoneText = useMilestoneText();
  const lastOpenAt = useRef(0);

  function open(href: Href) {
    const now = Date.now();
    if (now - lastOpenAt.current < REPEAT_PRESS_GUARD_MS) return;
    lastOpenAt.current = now;
    router.push(href);
  }

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "no_program")
    return (
      <Screen title={t("insight.title")}>
        <AppText tone="muted">{t("insight.empty")}</AppText>
      </Screen>
    );

  // From Day 1 the journey art opens the screen and carries the heading; before it, the plain title does.
  const hasJourney = data.journey.view.focus !== null;
  return (
    <Screen
      scroll
      title={hasJourney ? undefined : t("insight.title")}
      eyebrow={hasJourney ? undefined : milestoneText.dayLabel(data.day)}
    >
      {hasJourney ? (
        <JourneyCard journey={data.journey} heading={t("insight.title")} onOpen={() => open("/journey")} />
      ) : null}
      {data.commitment ? <CommitmentCard commitment={data.commitment} /> : null}
      <AttributeCard attributes={data.attributes} max={data.attributeMax} />
      <ConsistencyCard consistency={data.consistency} />
      <WeekRatesCard
        kind="quests"
        week={data.week}
        onOpenQuest={(questId) => open({ pathname: "/quest/[questId]", params: { questId } })}
      />
      <WeekRatesCard kind="pillars" week={data.week} />
      {data.questIds.length > 0 ? (
        <QuestHistoryLinks
          questIds={data.questIds}
          onOpen={(questId) => open({ pathname: "/quest/[questId]/history", params: { questId } })}
        />
      ) : null}
    </Screen>
  );
}
