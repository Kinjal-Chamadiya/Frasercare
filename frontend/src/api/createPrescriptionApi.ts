import { createLocalPrescriptionApi } from "./localPrescriptionApi";
import type { PrescriptionApi } from "./prescriptionApi";
import { RemotePrescriptionApi } from "./remotePrescriptionApi";

export type DataMode = "local" | "remote";

export function createPrescriptionApi(): { api: PrescriptionApi; mode: DataMode } {
  const base = import.meta.env.VITE_API_BASE_URL?.trim();
  if (base) return { api: new RemotePrescriptionApi(), mode: "remote" };
  return { api: createLocalPrescriptionApi(window.sessionStorage), mode: "local" };
}
