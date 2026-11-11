/** Scroll offset that puts an item in the middle of a horizontal row, never before the start of the row. */
export function centeredOffset(itemX: number, itemWidth: number, viewportWidth: number): number {
  return Math.max(0, itemX - (viewportWidth - itemWidth) / 2);
}
