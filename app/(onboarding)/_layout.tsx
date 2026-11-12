import { Redirect, Stack } from "expo-router";
import { useEffect } from "react";
import { BootError } from "@/features/app/BootError";
import { BootLoading } from "@/features/app/BootLoading";
import { useOnboardingGate } from "@/features/onboarding/useOnboardingGate";
import { useOnboardingSession } from "@/state/onboarding";
import { colors } from "@/ui/tokens";

export default function OnboardingLayout() {
  const gate = useOnboardingGate();

  useEffect(() => () => useOnboardingSession.getState().reset(), []);

  if (gate.status === "loading") return <BootLoading />;
  if (gate.status === "error") return <BootError errorCode={gate.errorCode} onRetry={gate.retry} />;
  if (gate.hasProgram && !gate.hasDraft && !gate.needsContract) return <Redirect href="/today" />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="reminders" options={{ gestureEnabled: false }} />
      <Stack.Screen name="contract" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
