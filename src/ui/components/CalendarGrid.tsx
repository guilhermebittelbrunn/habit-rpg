import { StyleSheet, View } from "react-native";
import { withOpacity } from "../color";
import {
  CALENDAR_CELL_MAX_SIZE,
  CALENDAR_CELL_RADIUS,
  CALENDAR_OFF_FILL_OPACITY,
  CALENDAR_OFF_TEXT_OPACITY,
  CALENDAR_ROW_LABEL_WIDTH,
  colors,
  radius,
  space,
} from "../tokens";
import { AppText } from "./AppText";

export type CalendarCellState = "done" | "missed" | "today" | "future" | "off";

export interface CalendarGridCell {
  key: string;
  state: CalendarCellState;
  /** Day of the month inside the cell. */
  label?: string;
}

export interface CalendarGridRow {
  key: string;
  /** Short label at the start of the row; without it in every row, the label column goes away. */
  label?: string;
  /** Read for the whole row ("Week 1: done 5, not done 1"). */
  accessibilityLabel: string;
  /** null keeps an empty slot, as the days of another month. */
  cells: readonly (CalendarGridCell | null)[];
}

export interface CalendarGridProps {
  columnLabels: readonly string[];
  rows: readonly CalendarGridRow[];
  /** Largest side of a cell; CALENDAR_CELL_MAX_SIZE by default. */
  cellMaxSize?: number;
}

export interface CalendarCellProps {
  state: CalendarCellState;
  /** Fixed side, for legends; without it the cell fills its column. */
  size?: number;
}

/** One day: filled when done, dashed when missed, outlined today, faint without the quest or in the future. */
export function CalendarCell({ state, size }: CalendarCellProps) {
  return (
    <View
      style={[
        styles.cell,
        size === undefined ? styles.flexCell : { width: size },
        styles.swatch,
        cellStyles[state],
      ]}
    />
  );
}

const labelTones = StyleSheet.create({
  done: { color: colors.background },
  missed: { color: colors.textMuted },
  today: { color: colors.text },
  future: { color: colors.textMuted },
  off: { color: withOpacity(colors.textMuted, CALENDAR_OFF_TEXT_OPACITY) },
});

function GridCell({ cell, maxSize }: { cell: CalendarGridCell; maxSize: number }) {
  return (
    <View
      style={[styles.cell, styles.gridCell, styles.flexCell, { maxWidth: maxSize }, cellStyles[cell.state]]}
    >
      {cell.label ? (
        <AppText variant="numeric" numberOfLines={1} style={[styles.cellLabel, labelTones[cell.state]]}>
          {cell.label}
        </AppText>
      ) : null}
    </View>
  );
}

export function CalendarGrid({
  columnLabels,
  rows,
  cellMaxSize = CALENDAR_CELL_MAX_SIZE,
}: CalendarGridProps) {
  const labelled = rows.some((row) => row.label !== undefined);
  const rowStyle = [styles.row, !labelled && styles.spread];
  const slot = [styles.flexCell, { maxWidth: cellMaxSize }];

  return (
    <View style={styles.grid}>
      <View style={rowStyle} importantForAccessibility="no-hide-descendants" aria-hidden>
        {labelled ? <View style={styles.rowLabel} /> : null}
        {columnLabels.map((label, index) => (
          <AppText
            // biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder.
            key={index}
            variant="label"
            tone="muted"
            numberOfLines={1}
            style={[slot, styles.columnLabel]}
          >
            {label}
          </AppText>
        ))}
      </View>
      {rows.map((row) => (
        <View
          key={row.key}
          style={rowStyle}
          accessible
          role="group"
          accessibilityLabel={row.accessibilityLabel}
        >
          {labelled ? (
            <AppText variant="label" tone="muted" numberOfLines={1} style={styles.rowLabel}>
              {row.label}
            </AppText>
          ) : null}
          {columnLabels.map((_, index) => {
            const cell = row.cells[index];
            return cell ? (
              <GridCell key={cell.key} cell={cell} maxSize={cellMaxSize} />
            ) : (
              // biome-ignore lint/suspicious/noArrayIndexKey: padding cells only keep the columns aligned.
              <View key={`pad-${index}`} style={[styles.cell, slot]} />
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
  spread: { justifyContent: "space-between" },
  rowLabel: { width: CALENDAR_ROW_LABEL_WIDTH },
  columnLabel: { textAlign: "center", letterSpacing: 0 },
  flexCell: { flex: 1, maxWidth: CALENDAR_CELL_MAX_SIZE },
  cell: { aspectRatio: 1 },
  swatch: { borderRadius: CALENDAR_CELL_RADIUS },
  gridCell: { borderRadius: radius.sm, alignItems: "center", justifyContent: "center" },
  cellLabel: { letterSpacing: 0, textAlign: "center" },
});

const cellStyles = StyleSheet.create({
  done: { backgroundColor: colors.accent },
  missed: { borderWidth: 1, borderStyle: "dashed", borderColor: colors.textMuted },
  today: { borderWidth: 2, borderColor: colors.text },
  off: { backgroundColor: withOpacity(colors.border, CALENDAR_OFF_FILL_OPACITY) },
  future: { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
});
