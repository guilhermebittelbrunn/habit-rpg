import { Stack } from "expo-router";
import { colors } from "@/ui/tokens";

export default function QuestLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
  );
}
