import { StyleSheet, View } from "react-native";
import { PILLAR_SCALE } from "@/engine/constants";
import { PILLARS, type Profile } from "@/engine/types";
import { PillarIcon } from "@/features/illustrations/PillarIcon";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { MeterRow } from "@/ui/components/MeterRow";
import { hiddenFromAccessibility } from "@/ui/components/Scene";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors, space } from "@/ui/tokens";
import { useProfileText } from "./useProfileText";

export interface PillarListProps {
  profile: Profile;
}

/** The 7 pillars of the profile, 0 to 100, with the program focus in accent. */
export function PillarList({ profile }: PillarListProps) {
  const text = useProfileText();

  return (
    <Card style={styles.block}>
      <SectionLabel
        trailing={
          <AppText variant="numeric" tone="muted" {...hiddenFromAccessibility}>
            {text.pillarsScale}
          </AppText>
        }
      >
        {text.pillarsLabel}
      </SectionLabel>
      <View>
        {PILLARS.map((pillar) => {
          const focus = pillar === profile.focus;
          const value = profile.pillars[pillar];
          return (
            <MeterRow
              key={pillar}
              icon={<PillarIcon pillar={pillar} color={focus ? colors.accent : colors.textMuted} />}
              label={text.pillarLabel(pillar, focus)}
              value={value / PILLAR_SCALE}
              valueText={String(value)}
              accessibilityLabel={text.pillarA11y(pillar, value, focus)}
              tone={focus ? "accent" : "default"}
            />
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
});
