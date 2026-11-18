/** Point of the image kept in view when it is cropped, as fractions of its width and height (0 to 1). */
export interface SceneFocus {
  x: number;
  y: number;
}

export interface SceneBox {
  width: number;
  height: number;
}

export interface SceneFrame {
  width: number;
  height: number;
  left: number;
  top: number;
}

/** Scales the image to cover the box and slides it so the focus lines up like CSS background-position. */
export function coverFrame(box: SceneBox, imageAspectRatio: number, focus: SceneFocus): SceneFrame | null {
  if (box.width <= 0 || box.height <= 0) return null;
  const width = Math.max(box.width, box.height * imageAspectRatio);
  const height = width / imageAspectRatio;
  return {
    width,
    height,
    left: -(width - box.width) * focus.x,
    top: -(height - box.height) * focus.y,
  };
}

/** Height of an image as wide as `width`, at its own proportions, never taller than `maxHeight`. */
export function coverHeight(width: number, aspectRatio: number, maxHeight: number): number {
  if (width <= 0 || aspectRatio <= 0) return 0;
  return Math.min(width / aspectRatio, Math.max(0, maxHeight));
}
