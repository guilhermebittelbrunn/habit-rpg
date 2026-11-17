import { StyleSheet, View } from "react-native";
import type { PhaseSegment } from "@/engine/progression";
import type { LevelTier } from "@/engine/xp";
import { withOpacity } from "@/ui/color";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { ProgressBar } from "@/ui/components/ProgressBar";
import { SceneBanner } from "@/ui/components/SceneBanner";
import { CheckIcon } from "@/ui/icons/QuestIcons";
import {
  BACKDROP_BUTTON_BORDER_OPACITY,
  BACKDROP_BUTTON_FILL_OPACITY,
  colors,
  JOURNEY_REGION_ART_HEIGHT,
  radius,
  space,
} from "@/ui/tokens";
import { journeyRegionArt } from "../illustrations/journeyArt";
import { JourneyMarker } from "./JourneyMarker";
import { useJourneyText } from "./useJourneyText";

/** "Completed" pill with a green check, readable over the region art. */
export function DoneSeal() {
  const text = useJourneyText();

  return (
    <View style={styles.seal}>
      <CheckIcon color={colors.success} />
      <AppText variant="label" style={styles.sealText}>
        {text.done}
      </AppText>
    </View>
  );
}

export interface JourneyRegionProps {
  region: PhaseSegment;
  dayNumber: number;
  tier: LevelTier;
}

/** One region of the journey: the current one marked, past ones sealed, the ones ahead darkened. */
export function JourneyRegion({ region, dayNumber, tier }: JourneyRegionProps) {
  const text = useJourneyText();
  const art = journeyRegionArt(region.phase);
  const current = region.status === "current";

  return (
    <View accessible accessibilityLabel={text.regionA11y(region)}>
      <Card style={current && styles.current}>
        <SceneBanner
          source={art.source}
          focus={art.focus}
          aspectRatio={art.aspectRatio}
          height={JOURNEY_REGION_ART_HEIGHT}
          tone={region.status === "next" ? "dim" : "normal"}
          badge={region.status === "done" ? <DoneSeal /> : undefined}
        >
          <View style={styles.row}>
            {current ? <JourneyMarker tier={tier} /> : null}
            <View style={styles.names}>
              {current ? (
                <AppText variant="label" tone="accent" style={styles.upper}>
                  {text.status(region)}
                </AppText>
              ) : null}
              <AppText variant="heading">{text.regionName(region.phase)}</AppText>
            </View>
          </View>
        </SceneBanner>
        {current ? (
          <>
            <AppText variant="label" tone="accent">
              {text.progress(dayNumber, region)}
            </AppText>
            <ProgressBar value={region.daysIn / region.days} />
          </>
        ) : (
          <AppText variant="small" tone="muted">
            {region.status === "done" ? text.days(region) : text.status(region)}
          </AppText>
        )}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  current: { borderColor: colors.accent, borderWidth: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: space[3] },
  names: { flex: 1, minWidth: 0, gap: space[1] },
  upper: { textTransform: "uppercase" },
  seal: {
    flexDirection: "row",
    alignItems: "center",
    gap: space[1],
    paddingVertical: space[1],
    paddingLeft: space[2],
    paddingRight: space[3],
    borderRadius: radius.pill,
    backgroundColor: withOpacity(colors.background, BACKDROP_BUTTON_FILL_OPACITY),
    borderWidth: 1,
    borderColor: withOpacity(colors.text, BACKDROP_BUTTON_BORDER_OPACITY),
  },
  sealText: { color: colors.text },
});
