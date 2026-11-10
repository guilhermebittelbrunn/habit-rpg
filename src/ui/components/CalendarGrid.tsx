import { StyleSheet, View } from "react-native";
import {
  CALENDAR_CELL_MAX_SIZE,
  CALENDAR_CELL_RADIUS,
  CALENDAR_ROW_LABEL_WIDTH,
  colors,
  space,
} from "../tokens";
import { AppText } from "./AppText";

export type CalendarCellState = "done" | "missed" | "today" | "future" | "off";

export interface CalendarGridRow {
  key: string;
  /** Short label at the start of the row ("W1"). */
  label: string;
  /** Read for the whole row ("Week 1: done 5, not done 1"). */
  accessibilityLabel: string;
  cells: readonly { key: string; state: CalendarCellState }[];
}

export interface CalendarGridProps {
  columnLabels: readonly string[];
  rows: readonly CalendarGridRow[];
}

export interface CalendarCellProps {
  state: CalendarCellState;
  /** Fixed side, for legends; without it the cell fills its column. */
  size?: number;
}

/** One day: filled when done, outlined when missed or today, dimmed without the quest, faint in the future. */
export function CalendarCell({ state, size }: CalendarCellProps) {
  return (
    <View style={[styles.cell, size === undefined ? styles.flexCell : { width: size }, cellStyles[state]]} />
  );
}

export function CalendarGrid({ columnLabels, rows }: CalendarGridProps) {
  return (
    <View style={styles.grid}>
      <View style={styles.row} importantForAccessibility="no-hide-descendants" aria-hidden>
        <View style={styles.rowLabel} />
        {columnLabels.map((label, index) => (
          <AppText
            // biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder.
            key={index}
            variant="label"
            tone="muted"
            numberOfLines={1}
            style={[styles.flexCell, styles.columnLabel]}
          >
            {label}
          </AppText>
        ))}
      </View>
      {rows.map((row) => (
        <View
          key={row.key}
          style={styles.row}
          accessible
          role="group"
          accessibilityLabel={row.accessibilityLabel}
        >
          <AppText variant="label" tone="muted" numberOfLines={1} style={styles.rowLabel}>
            {row.label}
          </AppText>
          {columnLabels.map((_, index) => {
            const cell = row.cells[index];
            return cell ? (
              <CalendarCell key={cell.key} state={cell.state} />
            ) : (
              // biome-ignore lint/suspicious/noArrayIndexKey: padding cells only keep the columns aligned.
              <View key={`pad-${index}`} style={[styles.cell, styles.flexCell]} />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: space[1] },
  row: { flexDirection: "row", alignItems: "center", gap: space[1] },
  rowLabel: { width: CALENDAR_ROW_LABEL_WIDTH },
  columnLabel: { textAlign: "center", letterSpacing: 0 },
  flexCell: { flex: 1, maxWidth: CALENDAR_CELL_MAX_SIZE },
  cell: { aspectRatio: 1, borderRadius: CALENDAR_CELL_RADIUS },
});

const cellStyles = StyleSheet.create({
  done: { backgroundColor: colors.success },
  missed: { borderWidth: 1, borderColor: colors.textMuted },
  today: { borderWidth: 2, borderColor: colors.accent },
  off: { backgroundColor: colors.border },
  future: { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
});
