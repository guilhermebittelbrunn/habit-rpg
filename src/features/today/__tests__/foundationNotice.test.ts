import { describe, expect, it } from "vitest";
import type { AnchorGroup, BoardQuest, DayBoard } from "@/engine/types";
import { foundationBody } from "../foundationNotice";

function boardQuest(overrides: Partial<BoardQuest> = {}): BoardQuest {
  return {
    questId: "push_ups",
    anchor: "wake_up",
    dayGoal: 10,
    weekGoal: 10,
    frequency: 7,
    minimalPhase: false,
    questWeek: 4,
    flexible: false,
    difficultMinimal: false,
    status: "todo",
    doneMinimal: false,
    skipReason: null,
    attributes: ["STR", "CON"],
    goalDisplay: { kind: "amount", unit: "count", limit: false },
    streak: 0,
    amount: null,
    editable: true,
    session: null,
    ...overrides,
  };
}

function group(...quests: BoardQuest[]): AnchorGroup[] {
  return [{ anchor: "wake_up", quests }];
}

function board(overrides: Partial<DayBoard> = {}): DayBoard {
  return {
    date: "2027-01-14",
    dayNumber: 1,
    access: "today",
    difficult: false,
    fullDay: false,
    todo: [],
    done: [],
    skipped: [],
    rescue: [],
    ...overrides,
  };
}

const minimal = boardQuest({ questId: "reading", minimalPhase: true, questWeek: 1 });
const full = boardQuest();

describe("foundationBody: corpo do aviso da fundação", () => {
  it("fala da versão mínima quando uma quest a fazer está nas semanas da mínima", () => {
    expect(foundationBody(board({ todo: group(full, minimal) }))).toBe("minimal");
  });

  it("continua falando da mínima depois que a quest na mínima foi concluída", () => {
    expect(foundationBody(board({ todo: group(full), done: group({ ...minimal, status: "done" }) }))).toBe(
      "minimal",
    );
  });

  it("continua falando da mínima quando a quest na mínima foi pulada", () => {
    expect(
      foundationBody(board({ todo: group(full), skipped: group({ ...minimal, status: "skipped" }) })),
    ).toBe("minimal");
  });

  it("troca o corpo quando o dia tem quests e nenhuma está nas semanas da mínima", () => {
    expect(
      foundationBody(
        board({
          todo: group(full),
          done: group(boardQuest({ questId: "water", status: "done" })),
          skipped: group(boardQuest({ questId: "reading", status: "skipped" })),
        }),
      ),
    ).toBe("noMinimal");
  });

  it("no dia difícil sem quest nas semanas da mínima, o corpo também troca", () => {
    expect(
      foundationBody(
        board({ difficult: true, todo: group(boardQuest({ dayGoal: 1, difficultMinimal: true })) }),
      ),
    ).toBe("noMinimal");
  });

  it("quadro vazio fica com o corpo da versão mínima", () => {
    expect(foundationBody(board())).toBe("minimal");
  });
});
