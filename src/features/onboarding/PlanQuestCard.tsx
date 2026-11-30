import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/ui/components/AppText";
import { Card } from "@/ui/components/Card";
import { SectionLabel } from "@/ui/components/SectionLabel";
import { colors, space } from "@/ui/tokens";

export interface PlanQuestCardProps {
  name: string;
  /** Small caps line above the name, such as the pillar or the weekly frequency. */
  caption: string;
  sentence: string;
  obstacle?: string;
  /** The quest's days, between the sentence and the note. */
  schedule?: ReactNode;
  note?: string;
  children?: ReactNode;
}

export function PlanQuestCard({
  name,
  caption,
  sentence,
  obstacle,
  schedule,
  note,
  children,
}: PlanQuestCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.heading}>
        <SectionLabel tone="accent">{caption}</SectionLabel>
        <AppText variant="heading">{name}</AppText>
      </View>
      <AppText>{sentence}</AppText>
      {obstacle ? <AppText tone="muted">{obstacle}</AppText> : null}
      {schedule ? <View style={styles.schedule}>{schedule}</View> : null}
      {note ? (
        <AppText variant="small" tone="muted">
          {note}
        </AppText>
      ) : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: space[5], gap: space[3] },
  heading: { gap: space[1] },
  schedule: { marginTop: space[1] },
  actions: {
    gap: space[2],
    marginTop: space[1],
    paddingTop: space[4],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
