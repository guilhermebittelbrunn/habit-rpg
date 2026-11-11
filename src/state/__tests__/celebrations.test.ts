import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CelebrationEvent } from "@/engine/xp";
import { useCelebrations } from "../celebrations";

const GRADUATION: CelebrationEvent = {
  kind: "graduation",
  questId: "water",
  xp: 200,
  slot: { kind: "open" },
};
const OTHER_GRADUATION: CelebrationEvent = {
  kind: "graduation",
  questId: "reading",
  xp: 200,
  slot: { kind: "open" },
};

const queue = () => useCelebrations.getState().queue;

describe("fila de celebrações", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-11T20:00:00.000Z"));
    useCelebrations.setState({ queue: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("enfileirar uma lista vazia não muda a fila", () => {
    useCelebrations.getState().enqueue([GRADUATION], 0);
    const before = queue();

    useCelebrations.getState().enqueue([], 700);

    expect(queue()).toBe(before);
  });

  it("enfileira na ordem recebida, depois dos que já esperavam, com o mesmo instante de exibição", () => {
    useCelebrations.getState().enqueue([GRADUATION], 0);
    useCelebrations.getState().enqueue([OTHER_GRADUATION, GRADUATION], 700);

    expect(queue().map((item) => [item.event, item.showAt])).toEqual([
      [GRADUATION, Date.now()],
      [OTHER_GRADUATION, Date.now() + 700],
      [GRADUATION, Date.now() + 700],
    ]);
  });

  it("cada celebração enfileirada tem um id próprio", () => {
    useCelebrations.getState().enqueue([GRADUATION, GRADUATION], 0);

    const [first, second] = queue();
    expect(first?.id).not.toBe(second?.id);
  });

  it("fechar a mesma celebração duas vezes não tira a seguinte", () => {
    useCelebrations.getState().enqueue([GRADUATION, OTHER_GRADUATION], 0);
    const firstId = queue()[0]?.id ?? -1;

    useCelebrations.getState().dismiss(firstId);
    useCelebrations.getState().dismiss(firstId);

    expect(queue().map((item) => item.event)).toEqual([OTHER_GRADUATION]);
  });
});
