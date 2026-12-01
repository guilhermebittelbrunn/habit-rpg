import { Text, type TextProps } from "react-native";
import { colors, type TypographyVariant, typography } from "../tokens";

const toneColors = {
  default: colors.text,
  muted: colors.textMuted,
  faint: colors.textFaint,
  accent: colors.accent,
  gold: colors.gold,
  success: colors.success,
  danger: colors.danger,
} as const;

export type AppTextTone = keyof typeof toneColors;

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: AppTextTone;
}

export function AppText({ variant = "body", tone = "default", style, ...rest }: AppTextProps) {
  return <Text {...rest} style={[typography[variant], { color: toneColors[tone] }, style]} />;
}
