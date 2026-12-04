import type {
  AuditQuery,
  CreatePrescriptionInput,
  PagedResult,
  Prescription,
  PrescriptionQuery,
  AuditEvent,
} from "../domain/types";

export interface PrescriptionApi {
  setActor(name: string): void;
  list(query: PrescriptionQuery): Promise<PagedResult<Prescription>>;
  get(id: string): Promise<Prescription>;
  create(input: CreatePrescriptionInput): Promise<Prescription>;
  updateMedicine(id: string, drugName: string): Promise<Prescription>;
  updateStatus(id: string, status: Prescription["status"]): Promise<Prescription>;
  listAudit(query: AuditQuery): Promise<PagedResult<AuditEvent>>;
}
