import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { FLAME_PATH } from "../icons/flamePath";
import { APP_MARK_SHADE_OPACITY, colors } from "../tokens";

const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function pngSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(join(ROOT, file));
  expect([...bytes.subarray(0, PNG_SIGNATURE.length)]).toEqual(PNG_SIGNATURE);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

type Rgba = [number, number, number, number];

interface DecodedPng {
  width: number;
  pixel: (x: number, y: number) => Rgba;
}

const RGBA_BYTES = 4;
const PNG_COLOR_TYPE_RGBA = 6;

function paeth(left: number, up: number, upLeft: number): number {
  const estimate = left + up - upLeft;
  const toLeft = Math.abs(estimate - left);
  const toUp = Math.abs(estimate - up);
  const toUpLeft = Math.abs(estimate - upLeft);
  if (toLeft <= toUp && toLeft <= toUpLeft) return left;
  return toUp <= toUpLeft ? up : upLeft;
}

/** Only the format sips writes for these files: 8-bit RGBA, not interlaced. */
function decodePng(file: string): DecodedPng {
  const bytes = readFileSync(join(ROOT, file));
  const { width, height } = pngSize(file);
  expect({ bitDepth: bytes[24], colorType: bytes[25], interlace: bytes[28] }).toEqual({
    bitDepth: 8,
    colorType: PNG_COLOR_TYPE_RGBA,
    interlace: 0,
  });

  const idat: Buffer[] = [];
  for (let offset = PNG_SIGNATURE.length; offset < bytes.length; ) {
    const length = bytes.readUInt32BE(offset);
    if (bytes.toString("ascii", offset + 4, offset + 8) === "IDAT")
      idat.push(bytes.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
  }

  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * RGBA_BYTES;
  const pixels = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let i = 0; i < stride; i++) {
      const value = raw[y * (stride + 1) + 1 + i] ?? 0;
      const left = i >= RGBA_BYTES ? (pixels[y * stride + i - RGBA_BYTES] ?? 0) : 0;
      const up = y > 0 ? (pixels[(y - 1) * stride + i] ?? 0) : 0;
      const upLeft = y > 0 && i >= RGBA_BYTES ? (pixels[(y - 1) * stride + i - RGBA_BYTES] ?? 0) : 0;
      const predictor = [0, left, up, (left + up) >> 1, paeth(left, up, upLeft)][filter ?? 0] ?? 0;
      pixels[y * stride + i] = (value + predictor) & 0xff;
    }
  }

  return {
    width,
    pixel: (x, y) => {
      const at = y * stride + x * RGBA_BYTES;
      return [pixels[at] ?? 0, pixels[at + 1] ?? 0, pixels[at + 2] ?? 0, pixels[at + 3] ?? 0];
    },
  };
}

function rgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff];
}

function shaded(base: string, shade: string, opacity: number): [number, number, number] {
  const [from, to] = [rgb(base), rgb(shade)];
  return [0, 1, 2].map((channel) =>
    Math.round((from[channel] ?? 0) * (1 - opacity) + (to[channel] ?? 0) * opacity),
  ) as [number, number, number];
}

function expectColor(actual: Rgba, expected: [number, number, number]) {
  const [red, green, blue, alpha] = actual;
  expect(alpha).toBe(255);
  [red, green, blue].forEach((channel, index) => {
    expect(Math.abs(channel - (expected[index] ?? 0))).toBeLessThanOrEqual(2);
  });
}

const FLAME_CENTER_IN_1024 = { x: 512, y: 560 };

const iconSvg = readFileSync(join(ROOT, "assets/icon.svg"), "utf8");
const appJson = JSON.parse(readFileSync(join(ROOT, "app.json"), "utf8"));

describe("ícone do app", () => {
  it("o ícone do app é um PNG de 1024 × 1024", () => {
    expect(pngSize("assets/icon.png")).toEqual({ width: 1024, height: 1024 });
  });

  it("o favicon é um PNG de 48 × 48", () => {
    expect(pngSize("assets/favicon.png")).toEqual({ width: 48, height: 48 });
  });

  it("o ícone usa só o laranja e o fundo do tema", () => {
    const hexes = iconSvg.match(/#[0-9A-Fa-f]{6}\b/g) ?? [];

    expect(new Set(hexes.map((hex) => hex.toUpperCase()))).toEqual(
      new Set([colors.accent.toUpperCase(), colors.background.toUpperCase()]),
    );
  });

  it("o ícone não usa cor fora dos tokens em nenhuma notação", () => {
    const paints = [...iconSvg.matchAll(/\b(?:fill|stroke|stop-color|color)="([^"]*)"/g)].map(
      ([, value]) => value ?? "",
    );
    const allowed = new Set([colors.accent.toUpperCase(), colors.background.toUpperCase()]);

    expect(paints.length).toBeGreaterThan(0);
    for (const paint of paints) {
      if (paint.startsWith("url(#")) continue;
      expect(allowed).toContain(paint.toUpperCase());
    }
    expect(iconSvg).not.toMatch(/style=|rgba?\(|hsla?\(|#[0-9A-Fa-f]{3}\b|#[0-9A-Fa-f]{8}\b/);
  });

  it.each([
    ["assets/icon.png", 1024],
    ["assets/favicon.png", 48],
  ] as const)("os pixels de %s seguem o SVG e os tokens", (file, size) => {
    const png = decodePng(file);
    const last = size - 1;
    const flame = {
      x: Math.round((FLAME_CENTER_IN_1024.x * size) / 1024),
      y: Math.round((FLAME_CENTER_IN_1024.y * size) / 1024),
    };

    expect(png.width).toBe(size);
    expectColor(png.pixel(0, 0), rgb(colors.accent));
    expectColor(png.pixel(last, last), shaded(colors.accent, colors.background, APP_MARK_SHADE_OPACITY));
    expectColor(png.pixel(flame.x, flame.y), rgb(colors.background));
  });

  it("a sombra do ícone é a mesma da marca da abertura", () => {
    expect(iconSvg).toContain(`stop-opacity="${APP_MARK_SHADE_OPACITY}"`);
  });

  it("o ícone desenha a chama do streak", () => {
    expect(iconSvg).toContain(`d="${FLAME_PATH}"`);
  });

  it("o app.json aponta para o ícone e o favicon", () => {
    expect(appJson.expo.icon).toBe("./assets/icon.png");
    expect(appJson.expo.web.favicon).toBe("./assets/favicon.png");
  });
});
