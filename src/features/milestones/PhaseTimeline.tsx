import { StyleSheet, View } from "react-native";
import type { PhaseSegment } from "@/engine/progression";
import type { ActivePhase } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { colors, PROGRESS_BAR_HEIGHT, radius, space } from "@/ui/tokens";

const PERCENT = 100;

export interface PhaseTimelineProps {
  segments: readonly PhaseSegment[];
  phaseName(phase: ActivePhase): string;
  accessibilityLabel: string;
}

/** The three phases side by side, each as wide as its number of days: done ones full, the current one filling. */
export function PhaseTimeline({ segments, phaseName, accessibilityLabel }: PhaseTimelineProps) {
  return (
    <View style={styles.row} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      {segments.map((segment) => {
        const filled = segment.days > 0 ? Math.round((segment.daysIn / segment.days) * PERCENT) : 0;
        return (
          <View key={segment.phase} style={[styles.segment, { flex: segment.days }]}>
            <View style={styles.track}>
              <View
                style={[
                  styles.fill,
                  segment.status === "done" ? styles.done : styles.current,
                  { width: `${filled}%` },
                ]}
              />
            </View>
            <AppText
              variant="label"
              tone={segment.status === "current" ? "accent" : "muted"}
              numberOfLines={1}
              style={styles.name}
            >
              {phaseName(segment.phase)}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: space[1] },
  segment: { gap: space[2], minWidth: 0 },
  track: {
    height: PROGRESS_BAR_HEIGHT,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill },
  done: { backgroundColor: colors.success },
  current: { backgroundColor: colors.accent },
  name: { textTransform: "uppercase" },
});
