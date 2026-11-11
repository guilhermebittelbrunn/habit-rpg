import { describe, expect, it } from "vitest";
import { askReminderPermission } from "../../reminders/askReminderPermission";
import {
  MemoryNotificationScheduler,
  type MockNotificationScenario,
} from "../../reminders/scheduler/MemoryNotificationScheduler";
import type { NotificationScheduler } from "../../reminders/scheduler/types";
import { routeAfterOnboarding } from "../afterOnboarding";

function scheduler(scenario: MockNotificationScenario): NotificationScheduler {
  return new MemoryNotificationScheduler(scenario);
}

describe("rota depois de confirmar o plano", () => {
  it("com a permissão ainda não pedida, abre a tela de lembretes", async () => {
    expect(await routeAfterOnboarding(scheduler("ask"))).toBe("/reminders");
    expect(await routeAfterOnboarding(scheduler("refuse"))).toBe("/reminders");
  });

  it("com a permissão já decidida, vai direto para a Hoje", async () => {
    expect(await routeAfterOnboarding(scheduler("granted"))).toBe("/today");
    expect(await routeAfterOnboarding(scheduler("denied"))).toBe("/today");
    expect(await routeAfterOnboarding(scheduler("scheduleError"))).toBe("/today");
  });

  it("depois de o iOS responder ao pedido, a tela não volta", async () => {
    const asked = scheduler("refuse");
    await asked.requestPermission();
    expect(await routeAfterOnboarding(asked)).toBe("/today");
  });

  it("depois de ativar os lembretes, o próximo refazer vai direto para a Hoje", async () => {
    const asked = scheduler("ask");
    await askReminderPermission(asked, async () => undefined);
    expect(await routeAfterOnboarding(asked)).toBe("/today");
  });

  it("sem notificações no aparelho, vai para a Hoje", async () => {
    const unavailable = scheduler("ask");
    unavailable.getPermission = async () => "unavailable";
    expect(await routeAfterOnboarding(unavailable)).toBe("/today");
  });

  it("erro ao consultar a permissão não prende ninguém no onboarding", async () => {
    const broken = scheduler("ask");
    broken.getPermission = () => Promise.reject(new Error("simulated failure"));
    expect(await routeAfterOnboarding(broken)).toBe("/today");
  });
});
