import { StyleSheet, View } from "react-native";
import type { PhaseSegment } from "@/engine/progression";
import type { ActivePhase } from "@/engine/types";
import { AppText } from "@/ui/components/AppText";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { space } from "@/ui/tokens";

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
        const current = segment.status === "current";
        return (
          <View key={segment.phase} style={[styles.segment, { flex: segment.days }]}>
            <ProgressBar
              value={segment.days > 0 ? segment.daysIn / segment.days : 0}
              tone={segment.status === "done" ? "success" : "accent"}
            />
            <AppText
              variant={current ? "smallStrong" : "small"}
              tone={current ? "accent" : "muted"}
              numberOfLines={1}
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
});
