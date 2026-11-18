import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, StyleSheet, View } from "react-native";
import type { BoardQuest, QuestId } from "@/engine/types";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { questScene, questSceneFocus } from "@/features/illustrations/scenes";
import { usePlanText } from "@/features/onboarding/usePlanText";
import { leaveTo } from "@/features/quest/leave";
import { QuestDetailTiles } from "@/features/quest/QuestDetailTiles";
import { RecentDays } from "@/features/quest/RecentDays";
import { SessionLogCard } from "@/features/quest/SessionLogCard";
import { SessionLogSheet } from "@/features/quest/SessionLogSheet";
import { type QuestDetailData, useQuestDetail } from "@/features/quest/useQuestDetail";
import { useQuestDetailActions } from "@/features/quest/useQuestDetailActions";
import { ViceShadowCard } from "@/features/shadows/ViceShadowCard";
import { SkipSheet } from "@/features/today/SkipSheet";
import { useQuestText } from "@/features/today/useQuestText";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { HeroScreen } from "@/ui/components/HeroScreen";
import { IconButton } from "@/ui/components/IconButton";
import { Pill } from "@/ui/components/Pill";
import { SceneHero } from "@/ui/components/Scene";
import { Screen } from "@/ui/components/Screen";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { XpRise } from "@/ui/components/XpRise";
import { ChevronLeftIcon } from "@/ui/icons/ChevronIcons";
import { FlameIcon } from "@/ui/icons/QuestIcons";
import { colors, MIN_TOUCH_SIZE, PILL_ICON_SIZE, PRESSED_OPACITY, space } from "@/ui/tokens";

const leave = () => leaveTo("/today");

function openHistory(questId: QuestId) {
  router.push({ pathname: "/quest/[questId]/history", params: { questId } });
}

function BackButton() {
  const { t } = useTranslation();
  return (
    <IconButton backdrop accessibilityLabel={t("common.back")} onPress={leave}>
      <ChevronLeftIcon color={colors.text} />
    </IconButton>
  );
}

function HistoryLink({ questId, name }: { questId: QuestId; name: string }) {
  const { t } = useTranslation();
  return (
    <Pressable
      role="link"
      accessibilityLabel={t("quest.detail.historyA11y", { quest: name })}
      onPress={() => openHistory(questId)}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <AppText variant="label" tone="accent" style={styles.upper}>
        {t("quest.detail.history")}
      </AppText>
    </Pressable>
  );
}

function Hero({ questId }: { questId: QuestId }) {
  return <SceneHero source={questScene(questId)} focus={questSceneFocus(questId)} />;
}

export default function QuestDetailScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ questId: string; date?: string }>();
  const today = useCurrentDate();
  const data = useQuestDetail(params.questId ?? "", params.date, today);
  const detailActions = useQuestDetailActions({ reload: data.reload, leave });

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "not_found") {
    return (
      <Screen>
        <AppText tone="muted">{t("quest.detail.notFound")}</AppText>
        <Button variant="secondary" label={t("common.back")} onPress={leave} />
      </Screen>
    );
  }

  const quest = data.detail.day;
  if (!quest) return <AbsentQuest questId={data.detail.questId} />;
  return <QuestDay data={data} quest={quest} detailActions={detailActions} />;
}

function AbsentQuest({ questId }: { questId: QuestId }) {
  const { t } = useTranslation();
  const planText = usePlanText();
  const name = planText.questName(questId);

  return (
    <HeroScreen hero={<Hero questId={questId} />} overlay={<BackButton />}>
      <AppText variant="title" accessibilityRole="header">
        {name}
      </AppText>
      <AppText tone="muted">{t("quest.detail.absent", { quest: name })}</AppText>
      <View style={styles.endRow}>
        <HistoryLink questId={questId} name={name} />
      </View>
    </HeroScreen>
  );
}

interface QuestDayProps {
  data: QuestDetailData;
  quest: BoardQuest;
  detailActions: ReturnType<typeof useQuestDetailActions>;
}

function QuestDay({ data, quest, detailActions }: QuestDayProps) {
  const { t } = useTranslation();
  const text = useQuestText();
  const [skipOpen, setSkipOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const { detail, editable, date, relative } = data;
  const questEditable = editable && quest.editable;
  const { actions, celebratingXp, busy } = detailActions;
  const name = text.name(quest);
  const status = text.status(quest);
  const caption = text.caption(quest);
  const streak = text.streak(quest);
  const session = quest.status === "skipped" ? null : quest.session;

  const complete = () => {
    setSkipOpen(false);
    void actions.complete(quest.questId, date);
  };

  function footer() {
    if (!questEditable) return undefined;
    if (quest.status === "done") {
      return (
        <Button
          variant="secondary"
          label={t("today.quest.undo")}
          accessibilityLabel={t("today.quest.undoA11y", { quest: name })}
          disabled={busy}
          loading={actions.isSaving}
          onPress={() => void actions.undo(quest.questId, date)}
        />
      );
    }
    if (quest.status === "skipped") {
      return (
        <Button
          variant="secondary"
          label={t("today.quest.unskip")}
          accessibilityLabel={t("today.quest.unskipA11y", { quest: name })}
          disabled={busy}
          loading={actions.isSaving}
          onPress={() => void actions.unskip(quest.questId, date)}
        />
      );
    }
    return (
      <>
        <View>
          <Button
            label={t("today.quest.complete")}
            accessibilityLabel={t("today.quest.completeA11y", { quest: name })}
            disabled={busy}
            loading={actions.isSaving}
            onPress={complete}
          />
          {celebratingXp !== null ? (
            <XpRise label={t("today.quest.xpGain", { xp: celebratingXp })} style={styles.xp} />
          ) : null}
        </View>
        <Button
          variant="ghost"
          label={t(relative === "today" ? "quest.detail.skipToday" : "today.quest.skip")}
          accessibilityLabel={t("today.quest.skipA11y", { quest: name })}
          disabled={busy}
          onPress={() => setSkipOpen(true)}
        />
      </>
    );
  }

  return (
    <HeroScreen
      hero={<Hero questId={quest.questId} />}
      overlay={
        <>
          <BackButton />
          <Pill
            label={streak}
            accessibilityLabel={streak}
            icon={<FlameIcon color={colors.accent} size={PILL_ICON_SIZE} />}
          />
        </>
      }
      footer={footer()}
    >
      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          {name}
        </AppText>
        <AppText tone="muted">{text.sentence(quest)}</AppText>
        {status ? (
          <AppText
            variant="label"
            tone={status.tone === "muted" ? "muted" : "default"}
            style={[styles.upper, status.tone === "success" && styles.success]}
          >
            {status.label}
          </AppText>
        ) : null}
      </View>
      <QuestDetailTiles quest={quest} week={detail.week} xp={detail.xp} relative={relative} date={date} />
      {session ? (
        <SessionLogCard
          questName={name}
          goal={session}
          log={detail.sessionLog}
          done={quest.status === "done"}
          editable={questEditable}
          disabled={busy}
          onOpen={() => setSessionOpen(true)}
        />
      ) : null}
      <Card>
        <SectionLabel>{t("quest.detail.minimalLabel")}</SectionLabel>
        <AppText variant="bodyStrong">{text.minimal(quest)}</AppText>
        <AppText tone="muted">{t("quest.detail.minimalBody")}</AppText>
        {caption ? (
          <AppText variant="label" tone="accent">
            {caption}
          </AppText>
        ) : null}
      </Card>
      {data.shadow ? <ViceShadowCard shadow={data.shadow} /> : null}
      <RecentDays recent={detail.recent} done={detail.recentDone} missed={detail.recentMissed} />
      <View style={styles.attributesRow}>
        <AppText variant="label" tone="muted" style={[styles.upper, styles.attributes]}>
          {text.attributes(quest)}
        </AppText>
        <HistoryLink questId={quest.questId} name={name} />
      </View>
      {editable ? null : <AppText tone="muted">{t("quest.detail.readOnly")}</AppText>}
      {actions.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${actions.errorCode}`)}
        </AppText>
      ) : null}
      <SkipSheet
        visible={skipOpen && questEditable && quest.status === "todo"}
        questName={name}
        minimal={text.minimal(quest)}
        disabled={busy}
        onSkip={(reason) => {
          setSkipOpen(false);
          void actions.skip(quest.questId, date, reason);
        }}
        onDoMinimal={complete}
        onClose={() => setSkipOpen(false)}
      />
      {session && sessionOpen && questEditable ? (
        <SessionLogSheet
          visible
          questName={name}
          goal={session}
          logged={detail.sessionLog?.entry ?? null}
          done={quest.status === "done"}
          saving={actions.isSaving}
          onSave={(entry) => {
            setSessionOpen(false);
            void actions.logSession(quest.questId, date, entry);
          }}
          onClose={() => setSessionOpen(false)}
        />
      ) : null}
    </HeroScreen>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space[1] + 2 },
  upper: { textTransform: "uppercase" },
  success: { color: colors.success },
  attributesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
  },
  attributes: { flexShrink: 1 },
  endRow: { flexDirection: "row", justifyContent: "flex-end" },
  link: { minHeight: MIN_TOUCH_SIZE, justifyContent: "center" },
  pressed: { opacity: PRESSED_OPACITY },
  xp: { left: 0, right: 0, top: -space[2], textAlign: "center" },
});
