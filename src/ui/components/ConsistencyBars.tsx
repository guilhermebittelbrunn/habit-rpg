import { StyleSheet, View } from "react-native";
import { barHeight } from "../meter";
import {
  CONSISTENCY_BAR_MIN_HEIGHT,
  CONSISTENCY_BAR_RADIUS,
  CONSISTENCY_CHART_HEIGHT,
  colors,
  space,
} from "../tokens";

export interface ConsistencyBar {
  key: string;
  /** Share of the day done, 0 to 1; null leaves the column empty. */
  ratio: number | null;
  /** Still open: a dashed outline instead of a fill. */
  open: boolean;
}

export interface ConsistencyBarsProps {
  bars: readonly ConsistencyBar[];
  accessibilityLabel: string;
}

/** One bar per day, growing from the bottom; read as a single image. */
export function ConsistencyBars({ bars, accessibilityLabel }: ConsistencyBarsProps) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} style={styles.chart}>
      {bars.map((bar) => {
        const height = barHeight(bar.ratio, CONSISTENCY_CHART_HEIGHT, CONSISTENCY_BAR_MIN_HEIGHT);
        return (
          <View key={bar.key} style={styles.column}>
            {height > 0 ? (
              <View
                style={[
                  styles.bar,
                  { height },
                  bar.open ? styles.open : bar.ratio === 0 ? styles.zero : styles.fill,
                ]}
              />
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: {
    height: CONSISTENCY_CHART_HEIGHT,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: space[1],
  },
  column: { flex: 1, minWidth: 0, height: "100%", justifyContent: "flex-end" },
  bar: { borderRadius: CONSISTENCY_BAR_RADIUS },
  fill: { backgroundColor: colors.accent },
  zero: { backgroundColor: colors.border },
  open: { borderWidth: 1, borderStyle: "dashed", borderColor: colors.accent },
});
