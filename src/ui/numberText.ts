/** Keeps only the digits of what was typed or pasted; an empty field is null. */
export function parseWholeNumber(text: string): number | null {
  const digits = text.replace(/\D/g, "");
  return digits === "" ? null : Number(digits);
}

/** Digits needed to type the largest accepted value. */
export function digitsFor(max: number): number {
  return String(Math.trunc(Math.abs(max))).length;
}
