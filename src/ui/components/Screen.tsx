import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, space } from "../tokens";
import { AppText } from "./AppText";

export interface ScreenProps {
  children?: ReactNode;
  title?: string;
  scroll?: boolean;
}

export function Screen({ children, title, scroll = false }: ScreenProps) {
  const content = (
    <>
      {title ? (
        <AppText variant="title" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
      ) : null}
      {children}
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.content}>{content}</ScrollView>
      ) : (
        <View style={[styles.content, styles.fill]}>{content}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { padding: space[4], gap: space[4] },
  title: { marginBottom: space[2] },
});
