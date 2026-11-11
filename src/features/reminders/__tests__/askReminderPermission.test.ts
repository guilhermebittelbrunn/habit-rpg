import { describe, expect, it, vi } from "vitest";
import { askReminderPermission } from "../askReminderPermission";
import {
  MemoryNotificationScheduler,
  type MockNotificationScenario,
} from "../scheduler/MemoryNotificationScheduler";

function setup(scenario: MockNotificationScenario) {
  return { scheduler: new MemoryNotificationScheduler(scenario), onGranted: vi.fn(async () => undefined) };
}

describe("pedido de permissão dos lembretes", () => {
  it("aceito no pedido, agenda os lembretes uma vez", async () => {
    const { scheduler, onGranted } = setup("ask");
    expect(await askReminderPermission(scheduler, onGranted)).toBe("granted");
    expect(onGranted).toHaveBeenCalledTimes(1);
    expect(await scheduler.getPermission()).toBe("granted");
  });

  it("recusado no pedido, não agenda nada", async () => {
    const { scheduler, onGranted } = setup("refuse");
    expect(await askReminderPermission(scheduler, onGranted)).toBe("denied");
    expect(onGranted).not.toHaveBeenCalled();
  });

  it("já permitido antes, agenda de novo sem perguntar", async () => {
    const { scheduler, onGranted } = setup("granted");
    expect(await askReminderPermission(scheduler, onGranted)).toBe("granted");
    expect(onGranted).toHaveBeenCalledTimes(1);
  });

  it("já negado antes, devolve a negação sem agendar", async () => {
    const { scheduler, onGranted } = setup("denied");
    expect(await askReminderPermission(scheduler, onGranted)).toBe("denied");
    expect(onGranted).not.toHaveBeenCalled();
  });

  it("falha no pedido vira indisponível, sem agendar", async () => {
    const { scheduler, onGranted } = setup("ask");
    scheduler.requestPermission = () => Promise.reject(new Error("simulated failure"));
    expect(await askReminderPermission(scheduler, onGranted)).toBe("unavailable");
    expect(onGranted).not.toHaveBeenCalled();
  });
});
