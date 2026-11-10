import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { space } from "@/ui/tokens";

export interface PlanQuestCardProps {
  name: string;
  /** Small caps line above the name, such as the pillar or the weekly frequency. */
  caption: string;
  sentence: string;
  obstacle?: string;
  note?: string;
  children?: ReactNode;
}

export function PlanQuestCard({ name, caption, sentence, obstacle, note, children }: PlanQuestCardProps) {
  return (
    <Card>
      <SectionLabel>{caption}</SectionLabel>
      <AppText variant="heading">{name}</AppText>
      <AppText>{sentence}</AppText>
      {obstacle ? <AppText tone="muted">{obstacle}</AppText> : null}
      {note ? (
        <AppText variant="label" tone="muted">
          {note}
        </AppText>
      ) : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space[2], marginTop: space[2] },
});
