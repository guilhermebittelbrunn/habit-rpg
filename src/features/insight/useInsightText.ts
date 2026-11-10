import { useTranslation } from "react-i18next";
import { addDays } from "@/engine/calendar";
import { DAYS_PER_WEEK, PILLAR_SCALE, PROGRAM_DAYS } from "@/engine/constants";
import {
  ATTRIBUTES,
  type Attribute,
  type AttributeInsight,
  type CalendarWeek,
  type LocalDate,
  PILLARS,
  type Profile,
  type QuestId,
} from "@/engine/types";

const WEEKDAY_FORMAT: Intl.DateTimeFormatOptions = { weekday: "short" };

/** A local calendar day as a `Date` at local midnight, for the i18next date formatter. */
export function calendarDate(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export interface RateLine {
  label: string;
  /** "82% · 18 of 22", or the text for nothing scheduled. */
  value: string;
  accessibilityLabel: string;
}

export interface AttributeLine {
  attribute: Attribute;
  name: string;
  /** "50 → 62". */
  change: string;
  /** "+12". */
  gain: string;
  /** "Day 66: 140"; null once the program is over. */
  projection: string | null;
  accessibilityLabel: string;
}

export interface InsightText {
  questName(questId: QuestId): string;
  pillarRadarA11y(profile: Profile): string;
  attributeLines(attributes: AttributeInsight): AttributeLine[];
  attributeRadarA11y(lines: readonly AttributeLine[]): string;
  /** Percent and counts, or `empty` when nothing was scheduled. */
  rate(
    label: string,
    done: number,
    scheduled: number,
    percent: number | null,
    empty: "week" | "pillar",
  ): RateLine;
  /** Short weekday of each column, starting on the program's first weekday. */
  weekdayLabels(startDate: LocalDate): string[];
  weekRowLabel(week: CalendarWeek): string;
  weekRowA11y(week: CalendarWeek): string;
}

export function useInsightText(): InsightText {
  const { t } = useTranslation();

  function attributeLines({ day1, current, projection }: AttributeInsight): AttributeLine[] {
    return ATTRIBUTES.map((attribute) => {
      const name = t(`attributes.${attribute}`);
      const values = { day1: day1[attribute], current: current[attribute] };
      const projected = projection ? projection[attribute] : null;
      return {
        attribute,
        name,
        change: t("insight.attributes.row", values),
        gain: t("insight.attributes.gain", { gain: values.current - values.day1 }),
        projection:
          projected === null
            ? null
            : t("insight.attributes.projection", { day: PROGRAM_DAYS, value: projected }),
        accessibilityLabel:
          projected === null
            ? t("insight.attributes.rowFinalA11y", { attribute: name, ...values })
            : t("insight.attributes.rowA11y", {
                attribute: name,
                ...values,
                day: PROGRAM_DAYS,
                projection: projected,
              }),
      };
    });
  }

  return {
    questName: (questId) => t(`quests.${questId}.name`),
    pillarRadarA11y: (profile) =>
      t("insight.pillars.radarA11y", {
        summary: PILLARS.map((pillar) =>
          t("insight.pillars.valueA11y", {
            pillar: t(`pillars.${pillar}`),
            value: profile.pillars[pillar],
            max: PILLAR_SCALE,
          }),
        ).join(", "),
      }),
    attributeLines,
    attributeRadarA11y: (lines) =>
      t("insight.attributes.radarA11y", { summary: lines.map((line) => line.accessibilityLabel).join(", ") }),
    rate: (label, done, scheduled, percent, empty) => {
      if (percent === null) {
        return empty === "week"
          ? {
              label,
              value: t("insight.rates.nothingScheduled"),
              accessibilityLabel: t("insight.rates.nothingScheduledA11y", { label }),
            }
          : {
              label,
              value: t("insight.rates.noPillarQuests"),
              accessibilityLabel: t("insight.rates.noPillarQuestsA11y", { label }),
            };
      }
      return {
        label,
        value: t("insight.rates.value", { percent, done, scheduled }),
        accessibilityLabel: t("insight.rates.valueA11y", { label, done, scheduled, percent }),
      };
    },
    weekdayLabels: (startDate) =>
      Array.from({ length: DAYS_PER_WEEK }, (_, offset) =>
        t("insight.history.weekday", {
          date: calendarDate(addDays(startDate, offset)),
          formatParams: { date: WEEKDAY_FORMAT },
        }),
      ),
    weekRowLabel: (week) => t("insight.history.weekShort", { week: week.weekNumber }),
    weekRowA11y: (week) =>
      t("insight.history.rowA11y", { week: week.weekNumber, done: week.done, missed: week.missed }),
  };
}
