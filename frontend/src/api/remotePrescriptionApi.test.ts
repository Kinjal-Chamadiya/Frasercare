import { describe, expect, it } from "vitest";
import type { RequestFn } from "./http";
import { RemotePrescriptionApi } from "./remotePrescriptionApi";

const prescription = {
  id: "RX-1",
  patientName: "Sarah Wilson (demo)",
  drugName: "Amoxicillin 500 mg",
  status: "Pending",
  createdAt: "2026-12-04T00:00:00.000Z",
};

describe("remote prescription API", () => {
  it("posts only patient and medicine, then posts the next status", async () => {
    const calls: { path: string; init?: RequestInit }[] = [];
    const request: RequestFn = async <T>(path: string, init?: RequestInit): Promise<T> => {
      calls.push({ path, init });
      if (path.endsWith("/status")) {
        return { ...prescription, status: "InProgress" } as T;
      }
      return prescription as T;
    };
    const api = new RemotePrescriptionApi(request);

    await api.create({ patientName: " Sarah Wilson (demo) ", drugName: " Amoxicillin 500 mg " });
    expect(calls[0]?.path).toBe("/api/prescriptions");
    expect(calls[0]?.init?.method).toBe("POST");
    expect(JSON.parse(String(calls[0]?.init?.body))).toEqual({
      patientName: "Sarah Wilson (demo)",
      drugName: "Amoxicillin 500 mg",
    });

    const updated = await api.updateStatus("RX-1", "InProgress");
    expect(updated.status).toBe("InProgress");
    expect(calls[1]?.path).toBe("/api/prescriptions/RX-1/status");
    expect(calls[1]?.init?.method).toBe("POST");
    expect(JSON.parse(String(calls[1]?.init?.body))).toEqual({ status: "InProgress" });
  });

  it("rejects an unsupported status from the API", async () => {
    const request: RequestFn = async <T>() => ({ ...prescription, status: "Dispensed" }) as T;
    const api = new RemotePrescriptionApi(request);
    await expect(api.get("RX-1")).rejects.toThrow(/unsupported prescription status/i);
  });
});
