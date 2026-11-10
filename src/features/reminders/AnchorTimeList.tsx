import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { formatClock } from "@/engine/calendar";
import { ANCHOR_TIME_STEP_MINUTES } from "@/engine/constants";
import type { Anchor } from "@/engine/questionnaire";
import type { ErrorCode } from "@/i18n/errors";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { IconButton } from "@/ui/components/IconButton";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { ChevronLeftIcon, ChevronRightIcon } from "@/ui/icons/ChevronIcons";
import { colors, space } from "@/ui/tokens";
import type { AnchorTimeRow } from "./useReminderSettings";

export interface AnchorTimeListProps {
  anchors: readonly AnchorTimeRow[];
  ready: boolean;
  savingAnchor: Anchor | null;
  errorCode: ErrorCode | null;
  onShift: (anchor: Anchor, direction: -1 | 1) => void;
}

export function AnchorTimeList({ anchors, ready, savingAnchor, errorCode, onShift }: AnchorTimeListProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <SectionLabel>{t("settings.anchorTimes.label")}</SectionLabel>
      <AppText tone="muted">{t("settings.anchorTimes.hint")}</AppText>
      {anchors.map(({ anchor, minutes }) => {
        const label = t(`onboarding.S11.options.${anchor}`);
        const time = formatClock(minutes);
        const disabled = !ready || savingAnchor === anchor;
        const a11y = { anchor: label, minutes: ANCHOR_TIME_STEP_MINUTES };
        return (
          <View key={anchor} style={styles.row}>
            <AppText
              style={styles.label}
              accessibilityLabel={t("settings.anchorTimes.valueA11y", { anchor: label, time })}
            >
              {label}
            </AppText>
            <IconButton
              accessibilityLabel={t("settings.anchorTimes.earlierA11y", a11y)}
              disabled={disabled}
              onPress={() => onShift(anchor, -1)}
            >
              <ChevronLeftIcon color={colors.text} />
            </IconButton>
            {/* The anchor label already reads the time on iOS and Android. The web gives that label no
                accessible name, so these platform-only props keep the time readable there. */}
            <AppText
              variant="bodyStrong"
              style={styles.time}
              importantForAccessibility="no"
              accessibilityElementsHidden
            >
              {time}
            </AppText>
            <IconButton
              accessibilityLabel={t("settings.anchorTimes.laterA11y", a11y)}
              disabled={disabled}
              onPress={() => onShift(anchor, 1)}
            >
              <ChevronRightIcon color={colors.text} />
            </IconButton>
          </View>
        );
      })}
      {errorCode ? (
        <AppText tone="danger" accessibilityRole="alert">
          {t(`errors.${errorCode}`)}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: space[1] },
  label: { flex: 1 },
  time: { fontVariant: ["tabular-nums"], textAlign: "center" },
});
