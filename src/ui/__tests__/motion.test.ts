import { describe, expect, it, vi } from "vitest";
import { ENTER_MS, ENTER_RISE, STAGGER_DELAYS_MS } from "../tokens";

type Step = [string, unknown];

const native = vi.hoisted(() => ({ os: "ios" }));

vi.mock("react-native", () => ({
  AccessibilityInfo: {
    isReduceMotionEnabled: () => Promise.resolve(false),
    addEventListener: () => ({ remove: () => undefined }),
  },
  Platform: {
    get OS() {
      return native.os;
    },
  },
}));

vi.mock("react-native-reanimated", () => {
  const builder = (name: string) => {
    const steps: Step[] = [["preset", name]];
    const chain = {
      steps,
      duration: (value: number) => record(["duration", value]),
      delay: (value: number) => record(["delay", value]),
      easing: (value: unknown) => record(["easing", typeof value]),
      withInitialValues: (value: unknown) => record(["initial", value]),
    };
    function record(step: Step) {
      steps.push(step);
      return chain;
    }
    return chain;
  };
  return {
    Easing: { bezier: () => () => 0 },
    FadeIn: { duration: (value: number) => builder("FadeIn").duration(value) },
    FadeInDown: { duration: (value: number) => builder("FadeInDown").duration(value) },
    FadeOut: { duration: (value: number) => builder("FadeOut").duration(value) },
  };
});

const { enterFrom, staggerDelay } = await import("../motion");

function configOf(animation: unknown): Record<string, unknown> {
  return Object.fromEntries((animation as { steps: Step[] }).steps);
}

describe("escalonamento da entrada", () => {
  it("cada bloco espera o degrau do seu índice", () => {
    STAGGER_DELAYS_MS.forEach((delay, index) => {
      expect(staggerDelay(index)).toBe(delay);
    });
  });

  it("o primeiro bloco entra sem espera", () => {
    expect(staggerDelay(0)).toBe(0);
  });

  it("índice negativo conta como o primeiro bloco", () => {
    expect(staggerDelay(-1)).toBe(0);
    expect(staggerDelay(-10)).toBe(0);
  });

  it("depois do último degrau os blocos entram juntos com o último atraso", () => {
    const last = STAGGER_DELAYS_MS[STAGGER_DELAYS_MS.length - 1];

    expect(staggerDelay(STAGGER_DELAYS_MS.length)).toBe(last);
    expect(staggerDelay(50)).toBe(last);
  });

  it("os degraus encurtam: o intervalo entre blocos nunca cresce", () => {
    const gaps = STAGGER_DELAYS_MS.slice(1).map((delay, index) => delay - (STAGGER_DELAYS_MS[index] ?? 0));

    gaps.slice(1).forEach((gap, index) => {
      expect(gap).toBeLessThanOrEqual(gaps[index] ?? gap);
    });
  });
});

describe("entrada de um bloco", () => {
  it("no iPhone sobe ENTER_RISE pontos com fade, no tempo de entrada e com o atraso do índice", () => {
    native.os = "ios";

    expect(configOf(enterFrom(2, false))).toEqual({
      preset: "FadeInDown",
      duration: ENTER_MS,
      delay: STAGGER_DELAYS_MS[2],
      easing: "function",
      initial: { opacity: 0, transform: [{ translateY: ENTER_RISE }] },
    });
  });

  it("com reduzir movimento fica só o fade, mantendo o atraso", () => {
    native.os = "ios";

    expect(configOf(enterFrom(2, true))).toEqual({
      preset: "FadeIn",
      duration: ENTER_MS,
      delay: STAGGER_DELAYS_MS[2],
    });
  });

  it("no navegador usa o fade pronto, que mantém o bloco no fluxo", () => {
    native.os = "web";
    try {
      expect(configOf(enterFrom(1, false))).toEqual({
        preset: "FadeIn",
        duration: ENTER_MS,
        delay: STAGGER_DELAYS_MS[1],
      });
    } finally {
      native.os = "ios";
    }
  });
});
