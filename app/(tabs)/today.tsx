import { Redirect, router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import { FULL_DAY_XP, PROGRAM_DAYS } from "@/engine/constants";
import {
  type BoardQuest,
  type Energy,
  QUEST_DAY_STATUSES,
  type QuestDayStatus,
  type QuestId,
} from "@/engine/types";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useCurrentDate } from "@/features/app/useCurrentDate";
import { BackupReminder } from "@/features/backup/BackupReminder";
import { useBackupReminder } from "@/features/backup/useBackupReminder";
import { useRedoQuestionnaire } from "@/features/backup/useRedoQuestionnaire";
import { useMilestoneScreens } from "@/features/milestones/useMilestoneScreens";
import { ReviewReminder } from "@/features/review/ReviewReminder";
import { useReviewGate } from "@/features/review/useReviewGate";
import { DayNavigator } from "@/features/today/DayNavigator";
import { EnergySheet } from "@/features/today/EnergySheet";
import { foundationBody } from "@/features/today/foundationNotice";
import { NotStartedNotice } from "@/features/today/NotStartedNotice";
import { SkipSheet } from "@/features/today/SkipSheet";
import { TodayAllDoneScene } from "@/features/today/TodayAllDoneScene";
import { TodayHeader } from "@/features/today/TodayHeader";
import { TodayNotices } from "@/features/today/TodayNotices";
import { TodayQuestList } from "@/features/today/TodayQuestList";
import { useCheckin } from "@/features/today/useCheckin";
import { useCheckinPrompt } from "@/features/today/useCheckinPrompt";
import { useCompletionFeedback } from "@/features/today/useCompletionFeedback";
import { useQuestActions } from "@/features/today/useQuestActions";
import { useQuestText } from "@/features/today/useQuestText";
import { useTodayQuests } from "@/features/today/useTodayQuests";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { Screen } from "@/ui/components/Screen";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { SegmentBar } from "@/ui/components/SegmentBar";
import { colors } from "@/ui/tokens";

type OpenSheet = { kind: "checkin" } | { kind: "skip"; questId: QuestId };

function findQuest(
  groups: readonly { quests: readonly BoardQuest[] }[],
  questId: QuestId,
): BoardQuest | null {
  for (const group of groups) {
    const quest = group.quests.find((candidate) => candidate.questId === questId);
    if (quest) return quest;
  }
  return null;
}

export default function TodayScreen() {
  const { t } = useTranslation();
  const today = useCurrentDate();
  const data = useTodayQuests(today);
  const ready = data.status === "ready" ? data : null;
  const boardIsSelected = ready !== null && ready.board.date === data.selected.date;
  const feedback = useCompletionFeedback(data.reload, ready ? ready.board : null);
  const actions = useQuestActions(feedback.onSaved);
  const checkin = useCheckin(data.reload);
  const prompt = useCheckinPrompt({
    today,
    access: boardIsSelected ? ready.board.access : null,
    energy: ready ? ready.energy : null,
    todoCount: ready ? ready.counts.todo : 0,
  });
  const text = useQuestText();
  const [tab, setTab] = useState<QuestDayStatus>("todo");
  const [sheet, setSheet] = useState<OpenSheet | null>(null);
  const reviewGate = useReviewGate(ready ? ready.review : null);
  const backupReminder = useBackupReminder(today);
  const redo = useRedoQuestionnaire();
  useMilestoneScreens({
    programId: ready ? ready.programId : null,
    today,
    reviewPending: ready ? ready.review !== null : true,
    mustReview: reviewGate.mustReview,
  });

  if (data.status === "loading") return <BootLoading />;
  if (data.status === "error") return <BootError errorCode={data.errorCode} onRetry={data.reload} />;
  if (data.status === "no_program") return <Redirect href="/" />;
  if (reviewGate.mustReview) return <Redirect href="/review" />;

  const { board, selected, counts, editable } = data;
  const total = counts.todo + counts.done + counts.skipped;
  const isToday = selected.relative === "today";
  const firstDay = isToday ? data.firstDay : null;
  const programFinished = board.access === "outside" && isToday && data.summary.phase === "after";
  const allDone = tab === "todo" && board.fullDay && isToday;
  const checkinOpen = sheet?.kind === "checkin" || (sheet === null && prompt.due);
  const skipCandidate = sheet?.kind === "skip" && editable ? findQuest(board.todo, sheet.questId) : null;
  const skipQuest = skipCandidate?.editable ? skipCandidate : null;
  const rescue = boardIsSelected
    ? board.rescue
        .filter((questId) => questId !== feedback.celebrating?.questId)
        .map((questId) => findQuest(board.todo, questId))
        .filter((quest) => quest !== null)
    : [];

  const leaveDay = (move: () => void) => () => {
    setSheet(null);
    feedback.flush();
    actions.clearError();
    move();
  };

  const changeTab = (next: QuestDayStatus) => {
    feedback.flush();
    setTab(next);
  };

  const closeCheckin = () => {
    setSheet(null);
    prompt.dismiss();
  };

  const selectEnergy = async (energy: Energy) => {
    if (await checkin.save(energy)) closeCheckin();
  };

  const openQuest = (questId: QuestId) => {
    setSheet(null);
    feedback.flush();
    router.push({ pathname: "/quest/[questId]", params: { questId, date: board.date } });
  };

  const completeQuest = (questId: QuestId) => {
    setSheet(null);
    void actions.complete(questId, board.date);
  };

  function emptyText(): string {
    if (tab === "todo") return t(allDone ? "today.empty.allDone" : "today.empty.todo");
    return t(tab === "done" ? "today.empty.done" : "today.empty.skipped");
  }

  return (
    <Screen scroll>
      <TodayHeader
        summary={data.summary}
        totalXp={data.totalXp}
        energy={data.energy}
        difficult={board.difficult}
        canCheckIn={data.canCheckIn}
        onOpenCheckin={() => setSheet({ kind: "checkin" })}
      />
      <DayNavigator
        date={selected.date}
        relative={selected.relative}
        dayNumber={boardIsSelected ? board.dayNumber : null}
        access={boardIsSelected ? board.access : null}
        totalDays={PROGRAM_DAYS}
        finished={programFinished}
        canGoBack={selected.canGoBack}
        canGoForward={selected.canGoForward}
        onPrevious={leaveDay(selected.previous)}
        onNext={leaveDay(selected.next)}
        onBackToToday={leaveDay(selected.backToToday)}
      />
      {total > 0 ? (
        <ProgressBar
          value={counts.done / total}
          accessibilityLabel={t("today.header.progressA11y", { done: counts.done, total })}
        />
      ) : null}
      {actions.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${actions.errorCode}`)}
        </AppText>
      ) : null}
      {checkin.errorCode && !checkinOpen ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${checkin.errorCode}`)}
        </AppText>
      ) : null}
      {redo.errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${redo.errorCode}`)}
        </AppText>
      ) : null}
      {data.review && reviewGate.showReminder ? (
        <ReviewReminder
          weekNumber={data.review.weekNumber}
          canDefer={data.review.canDefer}
          onOpen={() => router.replace("/review")}
        />
      ) : null}
      <TodayNotices
        rescue={rescue}
        vices={data.vices}
        difficult={boardIsSelected && board.difficult}
        canLeaveDifficult={data.canCheckIn}
        leavingDifficult={checkin.isSaving}
        foundation={
          boardIsSelected && isToday && data.startsIn === 0 && data.summary.phase === "foundation"
            ? foundationBody(board)
            : null
        }
        pendingQuestId={actions.pendingQuestId}
        isSaving={actions.isSaving}
        onDoMinimal={completeQuest}
        onLeaveDifficult={() => void checkin.save("normal")}
      />
      {firstDay ? (
        <>
          <NotStartedNotice
            startsIn={data.startsIn}
            startDate={data.bounds.start}
            endDate={data.bounds.end}
          />
          <SectionLabel>{t("today.notStarted.firstDayLabel")}</SectionLabel>
          <TodayQuestList
            groups={firstDay.todo}
            editable={false}
            actions={actions}
            date={firstDay.date}
            celebrating={null}
            onComplete={() => undefined}
            onSkip={() => undefined}
            onOpen={(questId) =>
              router.push({ pathname: "/quest/[questId]", params: { questId, date: firstDay.date } })
            }
          />
        </>
      ) : total === 0 && programFinished ? (
        <>
          <AppText tone="muted">{t("today.empty.finished", { days: PROGRAM_DAYS })}</AppText>
          {data.review === null ? (
            <Button
              variant="secondary"
              label={t("today.cycleSummary")}
              onPress={() => router.push("/cycle-end")}
            />
          ) : null}
          <Button label={t("today.newCycle")} loading={redo.isBusy} onPress={redo.start} />
        </>
      ) : total === 0 ? (
        <AppText tone="muted">{t("today.empty.noQuests")}</AppText>
      ) : (
        <>
          <SegmentBar<QuestDayStatus>
            value={tab}
            onChange={changeTab}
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
          {board[tab].length === 0 ? (
            <>
              {allDone ? <TodayAllDoneScene /> : null}
              <AppText tone="muted">{emptyText()}</AppText>
            </>
          ) : null}
          <TodayQuestList
            groups={board[tab]}
            editable={editable}
            actions={actions}
            date={board.date}
            celebrating={feedback.celebrating}
            onComplete={completeQuest}
            onSkip={(questId) => setSheet({ kind: "skip", questId })}
            onOpen={openQuest}
          />
        </>
      )}
      {backupReminder ? (
        <BackupReminder reminder={backupReminder} onOpen={() => router.push("/settings")} />
      ) : null}
      <EnergySheet
        visible={checkinOpen}
        energy={data.energy}
        isSaving={checkin.isSaving}
        errorCode={checkin.errorCode}
        onSelect={(energy) => void selectEnergy(energy)}
        onSkip={closeCheckin}
      />
      <SkipSheet
        visible={skipQuest !== null}
        questName={skipQuest ? text.name(skipQuest) : ""}
        minimal={skipQuest ? text.minimal(skipQuest) : ""}
        disabled={actions.isSaving}
        onSkip={(reason) => {
          if (!skipQuest) return;
          setSheet(null);
          void actions.skip(skipQuest.questId, board.date, reason);
        }}
        onDoMinimal={() => {
          if (skipQuest) completeQuest(skipQuest.questId);
        }}
        onClose={() => setSheet(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  fullDay: { color: colors.gold },
});
