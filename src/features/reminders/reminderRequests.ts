import type { TFunction } from "i18next";
import { RESCUE_AFTER_MISSES } from "@/engine/constants";
import type { ReminderItem } from "@/engine/types";
import { toDeviceDate } from "../app/localDate";
import { questAction } from "../onboarding/questAction";
import type { ReminderRequest } from "./scheduler";

function textOf(item: ReminderItem, translate: TFunction): Pick<ReminderRequest, "title" | "body"> {
  const name = translate(`quests.${item.questId}.name`);
  if (item.kind === "rescue") {
    return {
      title: translate("notifications.rescue.title", { quest: name }),
      body: translate("notifications.rescue.body", {
        misses: RESCUE_AFTER_MISSES,
        minimal: translate(`quests.${item.questId}.minimal`),
      }),
    };
  }
  return {
    title: name,
    body: translate("ifThen.sentence", {
      anchor: translate(`ifThen.anchors.${item.anchor}`),
      action: questAction(translate, item.questId, item.clock),
    }),
  };
}

/** Notification requests in the current language, at the device time of each reminder. */
export function buildReminderRequests(
  items: readonly ReminderItem[],
  translate: TFunction,
): ReminderRequest[] {
  return items.map((item) => ({
    identifier: `${item.kind}:${item.questId}:${item.date}`,
    fireAt: toDeviceDate(item.date, item.minutes),
    ...textOf(item, translate),
  }));
}
