import { Redirect } from "expo-router";
import { AppOpening } from "@/features/app/AppOpening";
import { BootError } from "@/features/app/BootError";
import { entryRoute } from "@/features/onboarding/entryRoute";
import { useOnboardingGate } from "@/features/onboarding/useOnboardingGate";

export default function Index() {
  const gate = useOnboardingGate();
  if (gate.status === "loading") return <AppOpening />;
  if (gate.status === "error") return <BootError errorCode={gate.errorCode} onRetry={gate.retry} />;
  return <Redirect href={entryRoute(gate)} />;
}
