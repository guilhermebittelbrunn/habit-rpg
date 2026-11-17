import i18next from "i18next";
import { describe, expect, it } from "vitest";
import en from "@/i18n/en";
import ptBR from "@/i18n/pt-BR";

async function translator(lng: "pt-BR" | "en") {
  const instance = i18next.createInstance();
  await instance.init({
    resources: { "pt-BR": { translation: ptBR }, en: { translation: en } },
    lng,
    interpolation: { escapeValue: false },
  });
  return (minutes: number, speed: number, distance: number) =>
    instance.t("today.goal.session", { minutes, speed, distance });
}

describe("texto da sessão da esteira", () => {
  it("pt-BR: 15 min a 4,5 km/h (≈ 1,1 km)", async () => {
    const t = await translator("pt-BR");

    expect(t(15, 4.5, 1.125)).toBe("15 min a 4,5 km/h (≈ 1,1 km)");
    expect(t(30, 5, 2.5)).toBe("30 min a 5,0 km/h (≈ 2,5 km)");
    expect(t(30, 6, 3)).toBe("30 min a 6,0 km/h (≈ 3 km)");
  });

  it("en: 15 min at 4.5 km/h (≈ 1.1 km)", async () => {
    const t = await translator("en");

    expect(t(15, 4.5, 1.125)).toBe("15 min at 4.5 km/h (≈ 1.1 km)");
    expect(t(30, 5, 2.5)).toBe("30 min at 5.0 km/h (≈ 2.5 km)");
  });
});
