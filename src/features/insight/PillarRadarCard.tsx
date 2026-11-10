import { useTranslation } from "react-i18next";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { PILLAR_SCALE } from "@/engine/constants";
import { PILLARS, type Profile } from "@/engine/types";
import { Card } from "@/ui/components/Card";
import { RadarChart } from "@/ui/components/RadarChart";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";
import { radarSize } from "./radarSize";
import { useInsightText } from "./useInsightText";

export interface PillarRadarCardProps {
  profile: Profile;
}

export function PillarRadarCard({ profile }: PillarRadarCardProps) {
  const { t } = useTranslation();
  const text = useInsightText();
  const { width } = useWindowDimensions();

  return (
    <Card>
      <SectionLabel>{t("insight.pillars.label")}</SectionLabel>
      <View style={styles.radar}>
        <RadarChart
          axes={PILLARS.map((pillar) => ({
            key: pillar,
            label: t(`pillars.${pillar}`),
            value: profile.pillars[pillar],
            highlighted: pillar === profile.focus,
          }))}
          max={PILLAR_SCALE}
          size={radarSize(width)}
          accessibilityLabel={text.pillarRadarA11y(profile)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  radar: { alignItems: "center", paddingTop: space[2] },
});
