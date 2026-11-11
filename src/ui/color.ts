const MAX_CHANNEL = 255;

/** Same token with an alpha channel, as #RRGGBBAA. Expects a #RRGGBB color. */
export function withOpacity(color: string, opacity: number): string {
  const clamped = Math.min(1, Math.max(0, opacity));
  const alpha = Math.round(clamped * MAX_CHANNEL)
    .toString(16)
    .toUpperCase()
    .padStart(2, "0");
  return `${color}${alpha}`;
}
