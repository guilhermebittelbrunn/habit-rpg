import { StyleSheet, View } from "react-native";
import { withOpacity } from "../color";
import { barHeight } from "../meter";
import {
  CONSISTENCY_BAR_MIN_HEIGHT,
  CONSISTENCY_BAR_RADIUS,
  CONSISTENCY_CHART_HEIGHT,
  CONSISTENCY_TODAY_DOT_SIZE,
  colors,
  space,
} from "../tokens";

export interface ConsistencyBar {
  key: string;
  /** Share of the day done, 0 to 1; null leaves the column empty. */
  ratio: number | null;
  /** Still open: a dashed outline instead of a fill, and a dot under the column. */
  open: boolean;
}

export interface ConsistencyBarsProps {
  bars: readonly ConsistencyBar[];
  accessibilityLabel: string;
}

// Today's share so far shows as a soft fill inside its dashed outline, so it reads as unfinished, not as low.
const OPEN_FILL_OPACITY = 0.35;

/** One bar per day, growing from a baseline, with today marked under its column; read as a single image. */
export function ConsistencyBars({ bars, accessibilityLabel }: ConsistencyBarsProps) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} style={styles.root}>
      <View style={styles.chart}>
        {bars.map((bar) => {
          const height = barHeight(bar.ratio, CONSISTENCY_CHART_HEIGHT, CONSISTENCY_BAR_MIN_HEIGHT);
          return (
            <View key={bar.key} style={styles.column}>
              {bar.open ? (
                <View style={[styles.bar, styles.open, { height: CONSISTENCY_CHART_HEIGHT }]}>
                  {height > 0 ? <View style={[styles.openFill, { height }]} /> : null}
                </View>
              ) : height > 0 ? (
                <View style={[styles.bar, { height }, bar.ratio === 0 ? styles.zero : styles.fill]} />
              ) : null}
            </View>
          );
        })}
      </View>
      <View style={styles.baseline} />
      <View style={styles.markers}>
        {bars.map((bar) => (
          <View key={bar.key} style={styles.column}>
            {bar.open ? <View style={styles.todayDot} /> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[1] },
  chart: {
    height: CONSISTENCY_CHART_HEIGHT,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: space[1],
  },
  column: { flex: 1, minWidth: 0, height: "100%", justifyContent: "flex-end", alignItems: "stretch" },
  bar: { borderRadius: CONSISTENCY_BAR_RADIUS },
  fill: { backgroundColor: colors.accent },
  zero: { backgroundColor: colors.borderStrong },
  open: {
    justifyContent: "flex-end",
    overflow: "hidden",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.accent,
  },
  openFill: { backgroundColor: withOpacity(colors.accent, OPEN_FILL_OPACITY) },
  baseline: { height: StyleSheet.hairlineWidth, backgroundColor: colors.borderStrong },
  markers: { height: CONSISTENCY_TODAY_DOT_SIZE, flexDirection: "row", gap: space[1] },
  todayDot: {
    alignSelf: "center",
    width: CONSISTENCY_TODAY_DOT_SIZE,
    height: CONSISTENCY_TODAY_DOT_SIZE,
    borderRadius: CONSISTENCY_TODAY_DOT_SIZE / 2,
    backgroundColor: colors.accent,
  },
});
