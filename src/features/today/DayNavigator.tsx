import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import type { DayAccess, LocalDate } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Button } from "@/ui/components/Button";
import { IconButton } from "@/ui/components/IconButton";
import { ChevronLeftIcon, ChevronRightIcon } from "@/ui/icons/ChevronIcons";
import { colors, space } from "@/ui/tokens";
import type { RelativeDay } from "./useSelectedDate";

export interface DayNavigatorProps {
  date: LocalDate;
  relative: RelativeDay | null;
  dayNumber: number | null;
  /** null while the selected day is still loading. */
  access: DayAccess | null;
  totalDays: number;
  /** Today after the last day: the title says the program is complete. */
  finished: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onPrevious(): void;
  onNext(): void;
  onBackToToday(): void;
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

function calendarDate(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function DayNavigator({
  date,
  relative,
  dayNumber,
  access,
  totalDays,
  finished,
  canGoBack,
  canGoForward,
  onPrevious,
  onNext,
  onBackToToday,
}: DayNavigatorProps) {
  const { t } = useTranslation();
  const formatted = t("today.nav.date", { date: calendarDate(date), formatParams: { date: DATE_FORMAT } });
  const relativeLabel = relative ? t(`today.nav.${relative}`) : null;
  const caption = relativeLabel
    ? t("today.nav.caption", { relative: relativeLabel, date: formatted })
    : formatted;
  const notice = noticeKey(access, relative);
  const fallbackTitle = finished ? t("today.header.finished") : (relativeLabel ?? formatted);
  const a11yTitle =
    dayNumber !== null ? t("today.header.dayA11y", { day: dayNumber, total: totalDays }) : fallbackTitle;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <IconButton onPress={onPrevious} disabled={!canGoBack} accessibilityLabel={t("today.nav.previous")}>
          <ChevronLeftIcon color={colors.text} />
        </IconButton>
        <View
          style={styles.center}
          accessible
          accessibilityRole="header"
          accessibilityLabel={t("today.nav.titleA11y", { title: a11yTitle, caption })}
        >
          {dayNumber !== null ? (
            <View style={styles.dayLine}>
              <AppText variant="display" numberOfLines={1}>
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
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {caption}
          </AppText>
        </View>
        <IconButton onPress={onNext} disabled={!canGoForward} accessibilityLabel={t("today.nav.next")}>
          <ChevronRightIcon color={colors.text} />
        </IconButton>
      </View>
      {notice ? <AppText tone="muted">{t(notice)}</AppText> : null}
      {relative !== "today" ? (
        <Button variant="secondary" label={t("today.nav.backToToday")} onPress={onBackToToday} />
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
  container: { gap: space[2] },
  row: { flexDirection: "row", alignItems: "center", gap: space[1] },
  center: { flex: 1, minWidth: 0, gap: space[1] },
  dayLine: { flexDirection: "row", alignItems: "baseline", gap: space[2] },
});
