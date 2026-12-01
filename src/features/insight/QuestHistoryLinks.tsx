import { useTranslation } from "react-i18next";
import type { QuestId } from "@/engine/types";
import { ListGroup, ListRow } from "@/ui/components/ListGroup";
import { useInsightText } from "./useInsightText";

export interface QuestHistoryLinksProps {
  questIds: readonly QuestId[];
  onOpen(questId: QuestId): void;
}

export function QuestHistoryLinks({ questIds, onOpen }: QuestHistoryLinksProps) {
  const { t } = useTranslation();
  const text = useInsightText();

  return (
    <ListGroup label={t("insight.history.label")}>
      {questIds.map((questId) => {
        const name = text.questName(questId);
        return (
          <ListRow
            key={questId}
            role="link"
            label={name}
            accessibilityLabel={t("insight.history.pickA11y", { quest: name })}
            onPress={() => onOpen(questId)}
          />
        );
      })}
    </ListGroup>
  );
}
