import { useEffect, useRef, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";
import type { CelebrationEvent } from "@/engine/xp";
import { type QueuedCelebration, useCelebrations } from "@/state/celebrations";
import { CELEBRATION_PRESS_GUARD_MS, haptics, useReducedMotion } from "@/ui";
import { DayCompleteView } from "./DayCompleteView";
import { GraduationView } from "./GraduationView";
import { LevelUpView } from "./LevelUpView";
import { PhaseChangeView } from "./PhaseChangeView";
import { StreakMilestoneView } from "./StreakMilestoneView";
import { useCelebrationText } from "./useCelebrationText";

/** True once the clock reaches `showAt`. */
function useShowAt(showAt: number | null): boolean {
  const [reached, setReached] = useState<number | null>(null);

  useEffect(() => {
    if (showAt === null) return;
    const wait = showAt - Date.now();
    if (wait <= 0) {
      setReached(showAt);
      return;
    }
    const timer = setTimeout(() => setReached(showAt), wait);
    return () => clearTimeout(timer);
  }, [showAt]);

  return showAt !== null && reached === showAt;
}

interface CelebrationContentProps {
  item: QueuedCelebration;
  next: CelebrationEvent | null;
  onDone(id: number): void;
}

function CelebrationContent({ item, next, onDone }: CelebrationContentProps) {
  const [leaving, setLeaving] = useState(false);
  const mountedAt = useRef(Date.now());
  const done = () => {
    // The next celebration's button takes the place of the one just tapped; a quick second tap must not close it.
    if (Date.now() - mountedAt.current < CELEBRATION_PRESS_GUARD_MS) return;
    setLeaving(true);
    onDone(item.id);
  };
  const { event } = item;

  if (event.kind === "day_complete") {
    const nextLevel = next?.kind === "level_up" ? next.level : null;
    return <DayCompleteView summary={event.summary} nextLevel={nextLevel} leaving={leaving} onDone={done} />;
  }
  if (event.kind === "level_up") return <LevelUpView celebration={event} leaving={leaving} onDone={done} />;
  if (event.kind === "streak_milestone")
    return <StreakMilestoneView milestone={event} leaving={leaving} onDone={done} />;
  if (event.kind === "phase_change")
    return <PhaseChangeView celebration={event} leaving={leaving} onDone={done} />;
  return (
    <GraduationView questId={event.questId} xp={event.xp} slot={event.slot} leaving={leaving} onDone={done} />
  );
}

/**
 * Shows the queued celebrations one at a time, full screen over whatever screen is open. The button, Esc on the
 * web, the Android back button and the VoiceOver escape all close the current one.
 */
export function CelebrationHost() {
  const head = useCelebrations((state) => state.queue[0] ?? null);
  const next = useCelebrations((state) => state.queue[1] ?? null);
  const dismiss = useCelebrations((state) => state.dismiss);
  const reducedMotion = useReducedMotion();
  const text = useCelebrationText();
  const ready = useShowAt(head?.showAt ?? null);
  const visible = head !== null && ready;
  const shownId = visible ? head.id : null;
  useEffect(() => {
    if (shownId !== null) haptics.success();
  }, [shownId]);
  const close = () => {
    if (head) dismiss(head.id);
  };
  const label = head ? text.a11y(head.event.kind) : "";

  return (
    <Modal
      visible={visible}
      animationType={reducedMotion ? "none" : "fade"}
      statusBarTranslucent
      onRequestClose={close}
      aria-label={label}
    >
      <View
        style={styles.root}
        accessibilityViewIsModal
        accessibilityLabel={label}
        onAccessibilityEscape={close}
      >
        {head ? (
          <CelebrationContent key={head.id} item={head} next={next?.event ?? null} onDone={dismiss} />
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
