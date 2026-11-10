import { describe, expect, it } from "vitest";
import { addDays, daysBetween, formatClock, isLocalDate, parseClock, weekdayOf } from "@/engine/calendar";

describe("calendário", () => {
  it("aceita uma data YYYY-MM-DD que existe", () => {
    expect(isLocalDate("2026-11-09")).toBe(true);
    expect(isLocalDate("2028-02-29")).toBe(true);
  });

  it.each(["2026-02-30", "2026-11-9", "2026-13-01", "09/11/2026", ""])("recusa %s como data", (value) => {
    expect(isLocalDate(value)).toBe(false);
  });

  it("soma dias atravessando a virada do mês e do ano", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-11-09", 65)).toBe("2027-01-13");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("2026-11-09 é segunda-feira", () => {
    expect(weekdayOf("2026-11-09")).toBe(1);
    expect(weekdayOf("2026-11-15")).toBe(0);
  });

  it("lança erro ao fazer conta com data inválida", () => {
    expect(() => addDays("2026-02-30", 1)).toThrow(RangeError);
    expect(() => daysBetween("2026-11-09", "2026-02-30")).toThrow(RangeError);
  });

  it("conta 0 dias entre um dia e ele mesmo", () => {
    expect(daysBetween("2026-11-09", "2026-11-09")).toBe(0);
  });

  it("conta dias atravessando a virada do mês e do ano", () => {
    expect(daysBetween("2026-11-30", "2026-12-01")).toBe(1);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2026-11-09", "2027-01-13")).toBe(65);
  });

  it("dá número negativo quando a segunda data vem antes", () => {
    expect(daysBetween("2026-11-16", "2026-11-09")).toBe(-7);
  });

  it("converte HH:mm em minutos desde a meia-noite", () => {
    expect(parseClock("07:15")).toBe(435);
    expect(parseClock("00:00")).toBe(0);
    expect(parseClock("23:59")).toBe(1439);
  });

  it.each(["24:00", "7:5", "07:60", "0715", ""])("recusa %s como horário", (value) => {
    expect(parseClock(value)).toBeNull();
  });

  it("R151: formata 420 como 07:00", () => {
    expect(formatClock(420)).toBe("07:00");
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(1439)).toBe("23:59");
  });

  it("R151: parseClock(formatClock(x)) devolve x", () => {
    for (const minutes of [0, 5, 59, 60, 435, 1200, 1439]) {
      expect(parseClock(formatClock(minutes))).toBe(minutes);
    }
  });

  it.each([-1, 1440, 7.5, Number.NaN])("formatClock recusa %s", (value) => {
    expect(() => formatClock(value)).toThrow(RangeError);
  });
});
