import type { CreatePrescriptionInput } from "./types";

export function buildCreatePrescriptionInput(
  patientName: string,
  drugName: string,
): CreatePrescriptionInput {
  return {
    patientName: patientName.trim(),
    drugName: drugName.trim(),
  };
}
