import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { colors, space } from "../tokens";
import { AppText } from "./AppText";
import { Card } from "./Card";

export interface QuestCardStatus {
  label: string;
  tone: "success" | "muted";
}

export interface QuestCardProps {
  name: string;
  sentence: string;
  goal?: string;
  caption?: string;
  attributes: string;
  streak?: string;
  status?: QuestCardStatus;
  /** Actions of the card, such as complete and skip. */
  children?: ReactNode;
}

export function QuestCard({
  name,
  sentence,
  goal,
  caption,
  attributes,
  streak,
  status,
  children,
}: QuestCardProps) {
  return (
    <Card>
      <AppText variant="heading">{name}</AppText>
      <AppText>{sentence}</AppText>
      {goal ? <AppText variant="bodyStrong">{goal}</AppText> : null}
      {caption ? (
        <AppText variant="label" tone="muted">
          {caption}
        </AppText>
      ) : null}
      <View style={styles.meta}>
        <AppText variant="label" tone="muted" style={styles.attributes}>
          {attributes}
        </AppText>
        {streak ? (
          <AppText variant="label" tone="muted">
            {streak}
          </AppText>
        ) : null}
      </View>
      {status ? (
        <AppText
          variant="bodyStrong"
          style={{ color: status.tone === "success" ? colors.success : colors.textMuted }}
        >
          {status.label}
        </AppText>
      ) : null}
      {children ? <View style={styles.actions}>{children}</View> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: space[2] },
  attributes: { flexShrink: 1 },
  actions: { gap: space[2], marginTop: space[2] },
});
