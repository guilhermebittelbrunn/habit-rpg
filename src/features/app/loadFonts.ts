import { Inter_400Regular, Inter_600SemiBold } from "@expo-google-fonts/inter";
import { JetBrainsMono_500Medium } from "@expo-google-fonts/jetbrains-mono";
import { Unbounded_700Bold } from "@expo-google-fonts/unbounded";
import { loadAsync } from "expo-font";

export function loadFonts(): Promise<void> {
  return loadAsync({ Unbounded_700Bold, Inter_400Regular, Inter_600SemiBold, JetBrainsMono_500Medium });
}
