import type { PrescriptionStatus } from "./status";

export interface Prescription {
  id: string;
  patientName: string;
  drugName: string;
  status: PrescriptionStatus;
  createdAt: string;
  locationId?: string;
  locationName?: string;
}

export interface AuditEvent {
  id: string;
  prescriptionId: string;
  action: string;
  fromStatus: PrescriptionStatus;
  toStatus: PrescriptionStatus;
  actor: string;
  occurredAt: string;
}

export interface CreatePrescriptionInput {
  patientName: string;
  drugName: string;
  locationId?: string;
  locationName?: string;
}

export interface PrescriptionQuery {
  search?: string;
  status?: PrescriptionStatus | "";
  from?: string;
  to?: string;
  locationId?: string;
  page?: number;
  pageSize?: number;
}

export interface AuditQuery {
  prescriptionId?: string;
  page?: number;
  pageSize?: number;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
