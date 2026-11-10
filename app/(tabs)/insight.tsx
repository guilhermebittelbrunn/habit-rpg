import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { QuestId } from "@/engine/types";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { AttributeCard } from "@/features/insight/AttributeCard";
import { PillarRadarCard } from "@/features/insight/PillarRadarCard";
import { QuestHistory } from "@/features/insight/QuestHistory";
import { RateList } from "@/features/insight/RateList";
import { useInsight } from "@/features/insight/useInsight";
import { AppText } from "@/ui/components/AppText";
import { Screen } from "@/ui/components/Screen";

export default function InsightScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useInsight(today);
  const [questId, setQuestId] = useState<QuestId | null>(null);

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "no_program")
    return (
      <Screen title={t("insight.title")}>
        <AppText tone="muted">{t("insight.empty")}</AppText>
      </Screen>
    );

  const selected = questId !== null && data.questIds.includes(questId) ? questId : (data.questIds[0] ?? null);
  const calendar = selected ? data.calendars.get(selected) : undefined;

  return (
    <Screen scroll title={t("insight.title")}>
      <PillarRadarCard profile={data.profile} />
      <AttributeCard attributes={data.attributes} max={data.attributeMax} />
      <RateList kind="weeks" history={data.history} />
      <RateList kind="pillars" history={data.history} focus={data.profile.focus} />
      {selected && calendar ? (
        <QuestHistory
          questIds={data.questIds}
          selected={selected}
          onSelect={setQuestId}
          calendar={calendar}
          startDate={data.startDate}
        />
      ) : null}
    </Screen>
  );
}
