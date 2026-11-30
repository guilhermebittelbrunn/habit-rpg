import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { space } from "../tokens";
import { AppText, type AppTextTone } from "./AppText";

export interface SectionLabelProps {
  children: string;
  tone?: AppTextTone;
  /** Shown at the end of the line, like a count or a link. */
  trailing?: ReactNode;
}

export function SectionLabel({ children, tone = "muted", trailing }: SectionLabelProps) {
  const label = (
    <AppText variant="label" tone={tone} style={styles.text}>
      {children}
    </AppText>
  );
  if (!trailing) return label;
  return (
    <View style={styles.row}>
      {label}
      {trailing}
    </View>
  );
}

const styles = StyleSheet.create({
  text: { textTransform: "uppercase" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[2] },
});
