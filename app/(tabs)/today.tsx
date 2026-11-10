import { Redirect, router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { FULL_DAY_XP, MINIMAL_VERSION_WEEKS, PROGRAM_DAYS } from "@/engine/constants";
import { type BoardQuest, QUEST_DAY_STATUSES, type QuestDayStatus, type QuestId } from "@/engine/types";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { BackupReminder } from "@/features/backup/BackupReminder";
import { useBackupReminder } from "@/features/backup/useBackupReminder";
import { useRedoQuestionnaire } from "@/features/backup/useRedoQuestionnaire";
import { questScene } from "@/features/illustrations/scenes";
import { ReviewReminder } from "@/features/review/ReviewReminder";
import { useReviewGate } from "@/features/review/useReviewGate";
import { DayNavigator } from "@/features/today/DayNavigator";
import { EnergyCheckin } from "@/features/today/EnergyCheckin";
import { SkipReasonPicker } from "@/features/today/SkipReasonPicker";
import { TodayHeader } from "@/features/today/TodayHeader";
import { useCheckin } from "@/features/today/useCheckin";
import { useQuestActions } from "@/features/today/useQuestActions";
import { useQuestText } from "@/features/today/useQuestText";
import { useTodayQuests } from "@/features/today/useTodayQuests";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { QuestCard } from "@/ui/components/QuestCard";
import { Screen } from "@/ui/components/Screen";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { SegmentBar } from "@/ui/components/SegmentBar";
import { colors, radius, space } from "@/ui/tokens";

export default function TodayScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useTodayQuests(today);
  const actions = useQuestActions(data.reload);
  const checkin = useCheckin(data.reload);
  const text = useQuestText();
  const [tab, setTab] = useState<QuestDayStatus>("todo");
  const [skipping, setSkipping] = useState<QuestId | null>(null);
  const reviewGate = useReviewGate(data.status === "ready" ? data.review : null);
  const backupReminder = useBackupReminder(today);
  const redo = useRedoQuestionnaire();

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "no_program") return <Redirect href="/questions" />;
  if (reviewGate.mustReview) return <Redirect href="/review" />;

  const { board, selected, counts, editable } = data;
  const total = counts.todo + counts.done + counts.skipped;
  const isToday = selected.relative === "today";
  const groups = board[tab];
  const boardIsSelected = board.date === selected.date;
  const programFinished = board.access === "outside" && isToday && data.summary.phase === "after";

  const leaveDay = (move: () => void) => () => {
    setSkipping(null);
    actions.clearError();
    move();
  };

  function emptyText(): string {
    if (tab === "todo") return t(board.fullDay && isToday ? "today.empty.allDone" : "today.empty.todo");
    return t(tab === "done" ? "today.empty.done" : "today.empty.skipped");
  }

  function questActions(quest: BoardQuest) {
    if (!editable) return null;
    const name = text.name(quest);
    const pending = actions.pendingQuestId === quest.questId;
    if (quest.status === "done") {
      return (
        <Button
          variant="secondary"
          label={t("today.quest.undo")}
          accessibilityLabel={t("today.quest.undoA11y", { quest: name })}
          loading={pending}
          disabled={actions.isSaving}
          onPress={() => actions.undo(quest.questId, board.date)}
        />
      );
    }
    if (quest.status === "skipped") {
      return (
        <Button
          variant="secondary"
          label={t("today.quest.unskip")}
          accessibilityLabel={t("today.quest.unskipA11y", { quest: name })}
          loading={pending}
          disabled={actions.isSaving}
          onPress={() => actions.unskip(quest.questId, board.date)}
        />
      );
    }
    if (skipping === quest.questId) {
      return (
        <SkipReasonPicker
          questName={name}
          disabled={actions.isSaving}
          onCancel={() => setSkipping(null)}
          onPick={(reason) => {
            setSkipping(null);
            actions.skip(quest.questId, board.date, reason);
          }}
        />
      );
    }
    return (
      <View style={styles.actionRow}>
        <View style={styles.action}>
          <Button
            label={t("today.quest.complete")}
            accessibilityLabel={t("today.quest.completeA11y", { quest: name })}
            loading={pending}
            disabled={actions.isSaving}
            onPress={() => actions.complete(quest.questId, board.date)}
          />
        </View>
        <View style={styles.action}>
          <Button
            variant="secondary"
            label={t("today.quest.skip")}
            accessibilityLabel={t("today.quest.skipA11y", { quest: name })}
            disabled={actions.isSaving}
            onPress={() => setSkipping(quest.questId)}
          />
        </View>
      </View>
    );
  }

  return (
    <Screen scroll>
      <TodayHeader summary={data.summary} />
      <DayNavigator
        date={selected.date}
        relative={selected.relative}
        dayNumber={boardIsSelected ? board.dayNumber : null}
        access={boardIsSelected ? board.access : null}
        canGoBack={selected.canGoBack}
        canGoForward={selected.canGoForward}
        onPrevious={leaveDay(selected.previous)}
        onNext={leaveDay(selected.next)}
        onBackToToday={leaveDay(selected.backToToday)}
      />
      {data.review && reviewGate.showReminder ? (
        <ReviewReminder
          weekNumber={data.review.weekNumber}
          canDefer={data.review.canDefer}
          onOpen={() => router.replace("/review")}
        />
      ) : null}
      {backupReminder ? (
        <BackupReminder reminder={backupReminder} onOpen={() => router.push("/settings")} />
      ) : null}
      {data.canCheckIn ? (
        <EnergyCheckin
          energy={data.energy}
          isSaving={checkin.isSaving}
          errorCode={checkin.errorCode}
          onSelect={checkin.save}
        />
      ) : null}
      {board.difficult ? (
        <View style={styles.difficult}>
          <AppText variant="bodyStrong">{t("today.difficult.title")}</AppText>
          <AppText tone="muted">{t("today.difficult.body", { weeks: MINIMAL_VERSION_WEEKS })}</AppText>
        </View>
      ) : null}
      {actions.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${actions.errorCode}`)}
        </AppText>
      ) : null}
      {redo.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${redo.errorCode}`)}
        </AppText>
      ) : null}
      {total === 0 && programFinished ? (
        <>
          <AppText tone="muted">{t("today.empty.finished", { days: PROGRAM_DAYS })}</AppText>
          <Button label={t("today.newCycle")} loading={redo.isBusy} onPress={redo.start} />
        </>
      ) : total === 0 ? (
        <AppText tone="muted">{t("today.empty.noQuests")}</AppText>
      ) : (
        <>
          <SegmentBar<QuestDayStatus>
            value={tab}
            onChange={setTab}
            options={QUEST_DAY_STATUSES.map((status) => ({
              value: status,
              label: t("today.tabs.label", { tab: t(`today.tabs.${status}`), count: counts[status] }),
            }))}
          />
          {tab === "done" && board.fullDay ? (
            <AppText variant="bodyStrong" style={styles.fullDay}>
              {t("today.fullDay", { xp: FULL_DAY_XP })}
            </AppText>
          ) : null}
          {groups.length === 0 ? <AppText tone="muted">{emptyText()}</AppText> : null}
          {groups.map((group) => (
            <View key={group.anchor} style={styles.group}>
              <SectionLabel>{t(`ifThen.anchors.${group.anchor}`)}</SectionLabel>
              {group.quests.map((quest) => (
                <QuestCard
                  key={quest.questId}
                  scene={questScene(quest.questId)}
                  name={text.name(quest)}
                  sentence={text.sentence(quest)}
                  goal={text.goal(quest) ?? undefined}
                  caption={text.caption(quest) ?? undefined}
                  attributes={text.attributes(quest)}
                  streak={text.streak(quest)}
                  status={text.status(quest)}
                >
                  {questActions(quest)}
                </QuestCard>
              ))}
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actionRow: { flexDirection: "row", gap: space[2] },
  action: { flex: 1 },
  difficult: {
    gap: space[1],
    padding: space[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.surface,
  },
  fullDay: { color: colors.gold },
  group: { gap: space[2] },
});
