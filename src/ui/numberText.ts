/** Keeps only the digits of what was typed or pasted; an empty field is null. */
export function parseWholeNumber(text: string): number | null {
  const digits = text.replace(/\D/g, "");
  return digits === "" ? null : Number(digits);
}

/** Digits needed to type the largest accepted value. */
export function digitsFor(max: number): number {
  return String(Math.trunc(Math.abs(max))).length;
}

const DECIMAL_SEPARATORS = /[.,]/;
// Repeating decimals and float noise (0.1 + 0.2) are cut well past any place a field shows.
const FORMAT_SIGNIFICANT_DIGITS = 12;

/** Digits and the first "," or "." of what was typed, cut to `decimals` places. */
export function sanitizeDecimalText(text: string, decimals: number): string {
  let result = "";
  let separatorAt = -1;
  for (const char of text) {
    if (/\d/.test(char)) {
      if (separatorAt >= 0 && result.length - separatorAt > decimals) continue;
      result += char;
    } else if (DECIMAL_SEPARATORS.test(char) && separatorAt < 0 && decimals > 0) {
      separatorAt = result.length;
      result += char;
    }
  }
  return result;
}

/** "4,5" and "4.5" read 4.5; "4," reads 4; empty or a lone separator is null. */
export function parseDecimal(text: string): number | null {
  if (!/\d/.test(text)) return null;
  const value = Number(text.replace(",", "."));
  return Number.isFinite(value) ? value : null;
}

/** The value with `separator`, without trailing zeros. */
export function formatDecimal(value: number, separator: string): string {
  return String(Number(value.toPrecision(FORMAT_SIGNIFICANT_DIGITS))).replace(".", separator);
}
