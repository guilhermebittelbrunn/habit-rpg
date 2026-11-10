import type { TFunction } from "i18next";
import { formatClock } from "@/engine/calendar";
import type { ClockMinutes, QuestId } from "@/engine/types";

/** The "then" part of the if-then sentence; the sleep quests carry the time of the week. */
export function questAction(translate: TFunction, questId: QuestId, clock: ClockMinutes | null): string {
  if (clock !== null && questId === "wake_on_time") {
    return translate("quests.wake_on_time.action", { time: formatClock(clock) });
  }
  if (clock !== null && questId === "in_bed_on_time") {
    return translate("quests.in_bed_on_time.action", { time: formatClock(clock) });
  }
  return translate(`quests.${questId}.action`);
}
