import { describe, expect, it } from "vitest";
import { parseAnchorTimeOverrides, serializeAnchorTimeOverrides } from "@/data/mappers/anchorTimesMapper";

describe("anchorTimesMapper", () => {
  it("ida e volta guarda os horários ajustados na ordem das âncoras", () => {
    const stored = serializeAnchorTimeOverrides({ bedtime: 1380, wake_up: 435 });

    expect(stored).toBe('{"wake_up":"07:15","bedtime":"23:00"}');
    expect(parseAnchorTimeOverrides(stored)).toEqual({ wake_up: 435, bedtime: 1380 });
  });

  it("sem valor gravado, nenhuma âncora tem ajuste", () => {
    expect(parseAnchorTimeOverrides(null)).toEqual({});
    expect(serializeAnchorTimeOverrides({})).toBe("{}");
  });

  it("JSON quebrado ou fora de forma vira {}", () => {
    expect(parseAnchorTimeOverrides("{wake_up")).toEqual({});
    expect(parseAnchorTimeOverrides("[]")).toEqual({});
    expect(parseAnchorTimeOverrides('"07:00"')).toEqual({});
    expect(parseAnchorTimeOverrides("null")).toEqual({});
  });

  it("âncora desconhecida e horário inválido são ignorados um a um", () => {
    expect(
      parseAnchorTimeOverrides(
        '{"wake_up":"24:00","lunch":"12:5","dinner":1200,"nap":"14:00","breakfast":"08:00"}',
      ),
    ).toEqual({ breakfast: 480 });
  });
});
