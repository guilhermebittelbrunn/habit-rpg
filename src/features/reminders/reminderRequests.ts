import type { TFunction } from "i18next";
import { RESCUE_AFTER_MISSES } from "@/engine/constants";
import type { QuestId, ReminderItem } from "@/engine/types";
import ptBR, { type Dictionary } from "@/i18n/pt-BR";
import { toDeviceDate } from "../app/localDate";
import { questAction } from "../onboarding/questAction";
import type { ReminderRequest } from "./scheduler";

type QuestTexts = Dictionary["quests"];

type MinimalActionQuestId = {
  [Id in keyof QuestTexts]: QuestTexts[Id] extends { minimalAction: string } ? Id : never;
}[keyof QuestTexts];

function hasMinimalAction(questId: QuestId): questId is MinimalActionQuestId {
  return "minimalAction" in ptBR.quests[questId];
}

function textOf(item: ReminderItem, translate: TFunction): Pick<ReminderRequest, "title" | "body"> {
  const name = translate(`quests.${item.questId}.name`);
  if (item.kind === "rescue") {
    return {
      title: translate("notifications.rescue.title", { quest: name }),
      body: translate("notifications.rescue.body", {
        count: RESCUE_AFTER_MISSES,
        minimal: translate(`quests.${item.questId}.minimal`),
      }),
    };
  }
  return {
    title: name,
    body: translate("ifThen.sentence", {
      anchor: translate(`ifThen.anchors.${item.anchor}`),
      action:
        item.minimal && hasMinimalAction(item.questId)
          ? translate(`quests.${item.questId}.minimalAction`)
          : questAction(translate, item.questId, item.clock),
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
