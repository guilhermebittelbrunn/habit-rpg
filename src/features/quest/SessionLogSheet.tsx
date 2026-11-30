import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import {
  SESSION_LOG_DISTANCE_DECIMALS,
  SESSION_LOG_DISTANCE_KM_MAX,
  SESSION_LOG_DISTANCE_KM_MIN,
  SESSION_LOG_MINUTES_MAX,
  SESSION_LOG_MINUTES_MIN,
  SESSION_LOG_SPEED_DECIMALS,
  SESSION_LOG_SPEED_KMH_MAX,
  SESSION_LOG_SPEED_KMH_MIN,
} from "@/engine/constants";
import type { SessionLogField } from "@/engine/progression";
import { SESSION_ENTRY_KINDS, type SessionEntry, type SessionGoal } from "@/engine/types";
import { AppText, type AppTextTone } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { NumberField } from "@/ui/components/NumberField";
import { SegmentBar } from "@/ui/components/SegmentBar";
import { Sheet } from "@/ui/components/Sheet";
import { digitsFor } from "@/ui/numberText";
import { colors, space } from "@/ui/tokens";
import { useQuestDetailText } from "./useQuestDetailText";
import { type SessionLogDraft, useSessionLogDraft } from "./useSessionLogDraft";

export interface SessionLogSheetProps {
  visible: boolean;
  questName: string;
  /** The day's session: the minimal one in weeks 1 to 3 and on a difficult day. */
  goal: SessionGoal;
  /** The day's record; null opens the fields at the day's session. */
  logged: SessionEntry | null;
  /** The quest is done on the day: a record below the goal will undo it. */
  done: boolean;
  saving: boolean;
  onSave(entry: SessionEntry): void;
  onClose(): void;
}

type Verdict = "incomplete" | "willComplete" | "stillDone" | "stillTodo" | "willUndo";

function verdictOf(draft: SessionLogDraft, done: boolean): Verdict {
  if (draft.met === null) return "incomplete";
  if (draft.met) return done ? "stillDone" : "willComplete";
  return done ? "willUndo" : "stillTodo";
}

const VERDICT_TONE: Readonly<Record<Verdict, AppTextTone>> = {
  incomplete: "muted",
  willComplete: "default",
  stillDone: "default",
  stillTodo: "muted",
  willUndo: "danger",
};

/** Room for the largest value, its separator and its decimal places. */
function decimalLength(max: number, decimals: number): number {
  return digitsFor(max) + 1 + decimals;
}

/** Logs the day's session as time and speed, with the distance worked out, or as the distance alone. */
export function SessionLogSheet({
  visible,
  questName,
  goal,
  logged,
  done,
  saving,
  onSave,
  onClose,
}: SessionLogSheetProps) {
  const { t } = useTranslation();
  const text = useQuestDetailText();
  const draft = useSessionLogDraft(goal, logged);
  const verdict = verdictOf(draft, done);
  const separator = t("common.decimalSeparator");
  const met = verdict === "willComplete" || verdict === "stillDone";

  const field = (
    name: SessionLogField,
    labels: { label: string; unit: string; a11y: string; hint: string },
    limits: { max: number; decimals: number },
  ) => (
    <NumberField
      label={labels.label}
      unit={labels.unit}
      value={draft.fields[name]}
      hint={labels.hint}
      errorText={labels.hint}
      invalid={draft.invalid[name]}
      maxLength={limits.decimals > 0 ? decimalLength(limits.max, limits.decimals) : digitsFor(limits.max)}
      decimals={limits.decimals}
      decimalSeparator={separator}
      disabled={saving}
      accessibilityLabel={labels.a11y}
      onChange={(value) => draft.setField(name, value)}
    />
  );

  return (
    <Sheet
      visible={visible}
      accessibilityLabel={t(logged ? "quest.session.editA11y" : "quest.session.logA11y", {
        quest: questName,
      })}
      onClose={onClose}
      dismissible={!saving}
      avoidKeyboard
    >
      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          {t("quest.session.sheet.title")}
        </AppText>
        <AppText tone="muted">{t("quest.session.sheet.goal", { goal: text.sessionGoal(goal) })}</AppText>
      </View>
      <SegmentBar
        accessibilityLabel={t("quest.session.sheet.modesA11y")}
        options={SESSION_ENTRY_KINDS.map((kind) => ({
          value: kind,
          label: t(`quest.session.sheet.modes.${kind}`),
        }))}
        value={draft.mode}
        onChange={(mode) => {
          if (!saving) draft.setMode(mode);
        }}
      />
      {draft.mode === "time_speed" ? (
        <View style={styles.fields}>
          {field(
            "minutes",
            {
              label: t("quest.session.sheet.minutes"),
              unit: t("quest.session.sheet.minutesUnit"),
              a11y: t("quest.session.sheet.minutesA11y"),
              hint: t("quest.session.sheet.minutesHint", {
                min: SESSION_LOG_MINUTES_MIN,
                max: SESSION_LOG_MINUTES_MAX,
              }),
            },
            { max: SESSION_LOG_MINUTES_MAX, decimals: 0 },
          )}
          {field(
            "speedKmh",
            {
              label: t("quest.session.sheet.speed"),
              unit: t("quest.session.sheet.speedUnit"),
              a11y: t("quest.session.sheet.speedA11y"),
              hint: t("quest.session.sheet.speedHint", {
                min: SESSION_LOG_SPEED_KMH_MIN,
                max: SESSION_LOG_SPEED_KMH_MAX,
              }),
            },
            { max: SESSION_LOG_SPEED_KMH_MAX, decimals: SESSION_LOG_SPEED_DECIMALS },
          )}
          {draft.derivedDistanceKm !== null ? (
            <AppText tone="muted">
              {t("quest.session.sheet.derived", { distance: draft.derivedDistanceKm })}
            </AppText>
          ) : null}
        </View>
      ) : (
        field(
          "distanceKm",
          {
            label: t("quest.session.sheet.distance"),
            unit: t("quest.session.sheet.distanceUnit"),
            a11y: t("quest.session.sheet.distanceA11y"),
            hint: t("quest.session.sheet.distanceHint", {
              min: SESSION_LOG_DISTANCE_KM_MIN,
              max: SESSION_LOG_DISTANCE_KM_MAX,
            }),
          },
          { max: SESSION_LOG_DISTANCE_KM_MAX, decimals: SESSION_LOG_DISTANCE_DECIMALS },
        )
      )}
      <AppText tone={VERDICT_TONE[verdict]} accessibilityLiveRegion="polite" style={met && styles.met}>
        {t(`quest.session.sheet.${verdict}`)}
      </AppText>
      <View style={styles.actions}>
        <Button
          label={t("quest.session.sheet.save")}
          haptic={null}
          disabled={draft.entry === null || saving}
          loading={saving}
          onPress={() => {
            if (draft.entry) onSave(draft.entry);
          }}
        />
        <Button variant="ghost" label={t("quest.session.sheet.cancel")} disabled={saving} onPress={onClose} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  heading: { gap: space[1] + 2 },
  fields: { gap: space[3] },
  met: { color: colors.success },
  actions: { gap: space[2] },
});
