import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { type LayoutRectangle, ScrollView, type ScrollViewInstance, StyleSheet, View } from "react-native";
import { START_DATE_MAX_DAYS_AHEAD } from "@/engine/constants";
import type { LocalDate } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { Chip } from "@/ui/components/Chip";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import { calendarDate } from "../insight/useInsightText";
import { centeredOffset } from "./centeredOffset";
import { OPTION_DATE_FORMAT, SPOKEN_DATE_FORMAT } from "./journeyDates";

export interface StartDatePickerProps {
  options: readonly LocalDate[];
  today: LocalDate;
  selected: LocalDate;
  disabled: boolean;
  onSelect(date: LocalDate): void;
}

/** One row of days to pick Day 1 from, today first. */
export function StartDatePicker({ options, today, selected, disabled, onSelect }: StartDatePickerProps) {
  const { t } = useTranslation();
  const format = (date: LocalDate, options: Intl.DateTimeFormatOptions) =>
    t("journeySummary.date", { date: calendarDate(date), formatParams: { date: options } });
  const scrollRef = useRef<ScrollViewInstance>(null);
  const viewportWidth = useRef<number | null>(null);
  const selectedFrame = useRef<LayoutRectangle | null>(null);
  const placed = useRef(false);

  // Coming back to the screen with a day near the end of the row picked, that day starts off screen.
  // Scroll to it once, when both widths are known; later taps keep the row where the person left it.
  const placeSelected = () => {
    const frame = selectedFrame.current;
    if (placed.current || viewportWidth.current === null || frame === null) return;
    placed.current = true;
    scrollRef.current?.scrollTo({
      x: centeredOffset(frame.x, frame.width, viewportWidth.current),
      animated: false,
    });
  };

  return (
    <View style={styles.section}>
      <SectionLabel>{t("journeySummary.pickerLabel")}</SectionLabel>
      <ScrollView
        ref={scrollRef}
        horizontal
        onLayout={(event) => {
          viewportWidth.current = event.nativeEvent.layout.width;
          placeSelected();
        }}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
        accessibilityRole="radiogroup"
        accessibilityLabel={t("journeySummary.pickerLabel")}
      >
        {options.map((date) => {
          const isToday = date === today;
          const spoken = format(date, SPOKEN_DATE_FORMAT);
          return (
            <View
              key={date}
              onLayout={(event) => {
                if (date !== selected) return;
                selectedFrame.current = event.nativeEvent.layout;
                placeSelected();
              }}
            >
              <Chip
                label={isToday ? t("journeySummary.today") : format(date, OPTION_DATE_FORMAT)}
                accessibilityRole="radio"
                accessibilityLabel={
                  isToday
                    ? t("journeySummary.optionTodayA11y", { date: spoken })
                    : t("journeySummary.optionA11y", { date: spoken })
                }
                selected={date === selected}
                disabled={disabled}
                onPress={() => onSelect(date)}
              />
            </View>
          );
        })}
      </ScrollView>
      <AppText variant="label" tone="muted">
        {t("journeySummary.pickerHint", { days: START_DATE_MAX_DAYS_AHEAD })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[2] },
  row: { gap: space[2] },
});
