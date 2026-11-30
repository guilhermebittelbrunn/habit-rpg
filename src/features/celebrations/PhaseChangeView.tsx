import type { PhaseChangeCelebration } from "@/engine/progression";
import { CelebrationBackdrop, CelebrationScreen } from "@/ui";
import { PhaseTimeline } from "../milestones/PhaseTimeline";
import { phaseChangeScene } from "../milestones/phaseScene";
import { useMilestoneText } from "../milestones/useMilestoneText";

export interface PhaseChangeViewProps {
  celebration: PhaseChangeCelebration;
  leaving: boolean;
  onDone(): void;
}

export function PhaseChangeView({ celebration, leaving, onDone }: PhaseChangeViewProps) {
  const text = useMilestoneText();
  const scene = phaseChangeScene(celebration.phase);

  return (
    <CelebrationScreen
      backdrop={<CelebrationBackdrop source={scene.source} focus={scene.focus} veil="graduation" />}
      align="start"
      eyebrow={text.phaseEyebrow(celebration)}
      eyebrowTone="accent"
      title={text.phaseName(celebration.phase)}
      body={text.phaseBody(celebration.phase)}
      action={{ label: text.phaseContinue(celebration.dayNumber), onPress: onDone, disabled: leaving }}
      entrance
    >
      <PhaseTimeline
        segments={celebration.timeline}
        phaseName={text.phaseName}
        accessibilityLabel={text.timelineA11y(celebration)}
      />
    </CelebrationScreen>
  );
}
