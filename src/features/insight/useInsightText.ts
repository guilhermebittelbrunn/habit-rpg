import { useTranslation } from "react-i18next";
import { CONSISTENCY_DAYS, PROGRAM_DAYS } from "@/engine/constants";
import {
  ATTRIBUTES,
  type Attribute,
  type AttributeInsight,
  type CompletionRate,
  type DailyConsistency,
  type LocalDate,
  type QuestId,
  type RateStanding,
} from "@/engine/types";

/** A local calendar day as a `Date` at local midnight, for the i18next date formatter. */
export function calendarDate(date: LocalDate): Date {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return new Date(year, month - 1, day);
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

export interface ConsistencyText {
  label: string;
  /** Rate of the closed days, or a dash before any day is over. */
  rate: string;
  /** "Day 1" under the first column; null when that column is outside the program. */
  firstLabel: string | null;
  /** "Today", or the last day of the program once it is over. */
  lastLabel: string;
  accessibilityLabel: string;
}

export interface WeekRowText {
  value: string;
  accessibilityLabel: string;
}

export interface InsightText {
  questName(questId: QuestId): string;
  attributeLines(attributes: AttributeInsight): AttributeLine[];
  attributeRadarA11y(lines: readonly AttributeLine[]): string;
  consistency(consistency: DailyConsistency): ConsistencyText;
  /** A row of the week; the lowest quest row is a link to the quest. */
  weekRow(
    label: string,
    row: CompletionRate & { standing: RateStanding },
    kind: "quest" | "pillar",
  ): WeekRowText;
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

  function consistency({ days, rate }: DailyConsistency): ConsistencyText {
    const first = days[0];
    const last = days[days.length - 1];
    const today = days.find((day) => day.open && day.percent !== null);
    const summary =
      rate.percent === null
        ? t("insight.consistency.a11yNoRate", { days: CONSISTENCY_DAYS })
        : t("insight.consistency.a11y", { days: CONSISTENCY_DAYS, percent: rate.percent });
    return {
      label: t("insight.consistency.label", { days: CONSISTENCY_DAYS }),
      rate:
        rate.percent === null
          ? t("insight.consistency.noRate")
          : t("insight.consistency.rate", { percent: rate.percent }),
      firstLabel: first?.dayNumber ? t("insight.consistency.day", { day: first.dayNumber }) : null,
      lastLabel:
        last && !last.open && last.dayNumber !== null
          ? t("insight.consistency.day", { day: last.dayNumber })
          : t("insight.consistency.today"),
      accessibilityLabel: today
        ? `${summary} ${t("insight.consistency.todayA11y", { percent: today.percent })}`
        : summary,
    };
  }

  function weekRow(
    label: string,
    { done, scheduled, percent, standing }: CompletionRate & { standing: RateStanding },
    kind: "quest" | "pillar",
  ): WeekRowText {
    const values = { label, done, scheduled, percent: percent ?? 0 };
    const a11yKey =
      standing !== "lowest"
        ? "insight.week.rowA11y"
        : kind === "quest"
          ? "insight.week.lowestA11y"
          : "insight.week.lowestPillarA11y";
    return {
      value: t("insight.week.percent", { percent: values.percent }),
      accessibilityLabel: t(a11yKey, values),
    };
  }

  return {
    questName: (questId) => t(`quests.${questId}.name`),
    attributeLines,
    attributeRadarA11y: (lines) =>
      t("insight.attributes.radarA11y", { summary: lines.map((line) => line.accessibilityLabel).join(", ") }),
    consistency,
    weekRow,
  };
}
