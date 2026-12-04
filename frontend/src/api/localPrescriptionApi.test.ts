import { describe, expect, it } from "vitest";
import { STATUS_CHANGE_ACTION } from "./contract";
import { ApiError } from "./errors";
import { createLocalPrescriptionApi } from "./localPrescriptionApi";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("local prescription workflow", () => {
  it("creates a pending prescription, advances status, and records an audit event", async () => {
    const api = createLocalPrescriptionApi(memoryStorage(), {
      seed: false,
      now: () => new Date("2026-12-04T12:00:00.000Z"),
    });
    api.setActor("Demo");

    const created = await api.create({
      patientName: "Sarah Wilson (demo)",
      drugName: "Amoxicillin 500 mg",
    });
    expect(created.status).toBe("Pending");

    await expect(api.updateStatus(created.id, "Completed")).rejects.toBeInstanceOf(ApiError);

    const inProgress = await api.updateStatus(created.id, "InProgress");
    const completed = await api.updateStatus(inProgress.id, "Completed");
    expect(completed.status).toBe("Completed");
    await expect(api.updateStatus(completed.id, "Pending")).rejects.toBeInstanceOf(ApiError);

    const audit = await api.listAudit({ prescriptionId: created.id, page: 1, pageSize: 10 });
    expect(audit.total).toBe(2);
    expect(audit.items.map((event) => event.toStatus)).toEqual(["Completed", "InProgress"]);
    expect(audit.items.every((event) => event.action === STATUS_CHANGE_ACTION)).toBe(true);
    expect(audit.items[0]?.actor).toBe("Demo");

    const edited = await api.updateMedicine(created.id, "Ibuprofen 200 mg");
    expect(edited.drugName).toBe("Ibuprofen 200 mg");
    expect(edited.status).toBe("Completed");
  });
});
