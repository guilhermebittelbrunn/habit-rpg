import { useTranslation } from "react-i18next";
import { StyleSheet } from "react-native";
import type { SessionGoal, SessionLogView } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors } from "@/ui/tokens";
import { useQuestDetailText } from "./useQuestDetailText";

export interface SessionLogCardProps {
  questName: string;
  goal: SessionGoal;
  log: SessionLogView | null;
  /** The quest is done on the day; a one-tap completion keeps a record below the goal. */
  done: boolean;
  /** The quest still accepts a record on the day: the button shows and the met text says it is still to do. */
  editable: boolean;
  disabled: boolean;
  onOpen(): void;
}

/** The day's session record on the quest screen, with whether it counts and the button that opens the sheet. */
export function SessionLogCard({
  questName,
  goal,
  log,
  done,
  editable,
  disabled,
  onOpen,
}: SessionLogCardProps) {
  const { t } = useTranslation();
  const text = useQuestDetailText();

  return (
    <Card>
      <SectionLabel>{t("quest.session.label")}</SectionLabel>
      {log ? (
        <>
          <AppText variant="bodyStrong">{text.sessionEntry(log.entry)}</AppText>
          {log.met && done ? (
            <AppText variant="label" style={styles.met}>
              {t("quest.session.met")}
            </AppText>
          ) : log.met ? (
            <AppText tone="muted">
              {t(editable ? "quest.session.metTodo" : "quest.session.metClosed")}
            </AppText>
          ) : (
            <AppText tone="muted">
              {t(done ? "quest.session.shortDone" : "quest.session.short", { goal: text.sessionGoal(goal) })}
            </AppText>
          )}
        </>
      ) : (
        <AppText tone="muted">{t("quest.session.empty")}</AppText>
      )}
      {editable ? (
        <Button
          variant="secondary"
          label={t(log ? "quest.session.edit" : "quest.session.log")}
          accessibilityLabel={t(log ? "quest.session.editA11y" : "quest.session.logA11y", {
            quest: questName,
          })}
          disabled={disabled}
          onPress={onOpen}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  met: { color: colors.success, textTransform: "uppercase" },
});
