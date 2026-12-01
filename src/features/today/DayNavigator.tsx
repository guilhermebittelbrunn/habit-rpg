import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import type { DayAccess, LocalDate } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { IconButton } from "@/ui/components/IconButton";
import { ChevronLeftIcon, ChevronRightIcon } from "@/ui/icons/ChevronIcons";
import {
  colors,
  DAY_NUMBER_COMPACT_BELOW_WIDTH,
  DAY_NUMBER_COMPACT_TYPE,
  DAY_NUMBER_MIN_FONT_SCALE,
  space,
} from "@/ui/tokens";
import type { RelativeDay } from "./useSelectedDate";

export interface DayNavigatorProps {
  date: LocalDate;
  relative: RelativeDay | null;
  dayNumber: number | null;
  totalDays: number;
  /** Today after the last day: the title says the program is complete. */
  finished: boolean;
  /** "Phase 1 · Foundation" above the day; null outside the program or while the day loads. */
  phaseLabel?: string | null;
  canGoBack: boolean;
  canGoForward: boolean;
  onPrevious(): void;
  onNext(): void;
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

function calendarDate(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** The day in display type, its date and the arrows that move between days. */
export function DayNavigator({
  date,
  relative,
  dayNumber,
  totalDays,
  finished,
  phaseLabel = null,
  canGoBack,
  canGoForward,
  onPrevious,
  onNext,
}: DayNavigatorProps) {
  const { t } = useTranslation();
  const compact = useWindowDimensions().width < DAY_NUMBER_COMPACT_BELOW_WIDTH;
  const formatted = t("today.nav.date", { date: calendarDate(date), formatParams: { date: DATE_FORMAT } });
  const relativeLabel = relative ? t(`today.nav.${relative}`) : null;
  const caption = relativeLabel
    ? t("today.nav.caption", { relative: relativeLabel, date: formatted })
    : formatted;
  const fallbackTitle = finished ? t("today.header.finished") : (relativeLabel ?? formatted);
  const a11yTitle =
    dayNumber !== null ? t("today.header.dayA11y", { day: dayNumber, total: totalDays }) : fallbackTitle;

  return (
    <View style={styles.container}>
      {phaseLabel ? (
        <AppText variant="label" tone="muted" numberOfLines={2} style={styles.upper}>
          {phaseLabel}
        </AppText>
      ) : null}
      <View style={styles.row}>
        <View
          style={styles.center}
          accessible
          accessibilityRole="header"
          accessibilityLabel={t("today.nav.titleA11y", { title: a11yTitle, caption })}
        >
          {dayNumber !== null ? (
            <View style={styles.dayLine}>
              <AppText
                variant="display"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={DAY_NUMBER_MIN_FONT_SCALE}
                style={[styles.day, compact && DAY_NUMBER_COMPACT_TYPE]}
              >
                {t("today.header.day", { day: dayNumber })}
              </AppText>
              <AppText variant="heading" tone="muted" numberOfLines={1}>
                {t("today.header.dayTotal", { total: totalDays })}
              </AppText>
            </View>
          ) : (
            <AppText variant="title" numberOfLines={2}>
              {fallbackTitle}
            </AppText>
          )}
          <AppText variant="small" tone="muted" numberOfLines={1}>
            {caption}
          </AppText>
        </View>
        <View style={styles.arrows}>
          <IconButton
            backdrop
            onPress={onPrevious}
            disabled={!canGoBack}
            accessibilityLabel={t("today.nav.previous")}
          >
            <ChevronLeftIcon color={colors.text} />
          </IconButton>
          <IconButton
            backdrop
            onPress={onNext}
            disabled={!canGoForward}
            accessibilityLabel={t("today.nav.next")}
          >
            <ChevronRightIcon color={colors.text} />
          </IconButton>
        </View>
      </View>
    </View>
  );
}

export interface DayAccessNoteProps {
  relative: RelativeDay | null;
  /** null while the selected day is still loading. */
  access: DayAccess | null;
  onBackToToday(): void;
}

/** Below the opening on any day but today: what can still change on it, and the way back to today. */
export function DayAccessNote({ relative, access, onBackToToday }: DayAccessNoteProps) {
  const { t } = useTranslation();
  const notice = noticeKey(access, relative);
  if (!notice && relative === "today") return null;

  return (
    <View style={styles.note}>
      {notice ? (
        <AppText variant="small" tone="muted">
          {t(notice)}
        </AppText>
      ) : null}
      {relative !== "today" ? (
        <View style={styles.back}>
          <Button variant="secondary" compact label={t("today.nav.backToToday")} onPress={onBackToToday} />
        </View>
      ) : null}
    </View>
  );
}

function noticeKey(
  access: DayAccess | null,
  relative: RelativeDay | null,
): "today.nav.readOnly" | "today.nav.planned" | "today.nav.outside" | null {
  if (access === "past") return "today.nav.readOnly";
  if (access === "future") return "today.nav.planned";
  if (access === "outside" && relative !== "today") return "today.nav.outside";
  return null;
}

const styles = StyleSheet.create({
  container: { gap: space[1] },
  upper: { textTransform: "uppercase" },
  row: { flexDirection: "row", alignItems: "flex-end", gap: space[3] },
  center: { flex: 1, minWidth: 0, gap: space[1] },
  dayLine: { flexDirection: "row", alignItems: "baseline", gap: space[2] },
  day: { flexShrink: 1 },
  arrows: { flexDirection: "row", gap: space[2], paddingBottom: space[1] },
  note: { gap: space[3] },
  back: { alignSelf: "flex-start" },
});
