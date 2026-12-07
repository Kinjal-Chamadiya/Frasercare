import { ApiError } from "./errors";
import { isPrescriptionStatus } from "../domain/status";
import type { AuditEvent, PagedResult, Prescription } from "../domain/types";

function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (!value || typeof value !== "object") throw new ApiError(500, message);
  return value as Record<string, unknown>;
}

export function parsePrescription(value: unknown): Prescription {
  const row = asRecord(value, "The API response is missing a prescription.");
  if (typeof row.status !== "string" || !isPrescriptionStatus(row.status)) {
    throw new ApiError(500, "The API returned an unsupported prescription status.");
  }
  if (typeof row.id !== "string" || typeof row.patientName !== "string" || typeof row.drugName !== "string") {
    throw new ApiError(500, "The API response is missing prescription fields.");
  }
  return {
    id: row.id,
    patientName: row.patientName,
    drugName: row.drugName,
    status: row.status,
    createdAt: typeof row.createdAt === "string" ? row.createdAt : "",
    locationId: typeof row.locationId === "string" ? row.locationId : undefined,
    locationName: typeof row.locationName === "string" ? row.locationName : undefined,
  };
}

export function parseAuditEvent(value: unknown): AuditEvent {
  const row = asRecord(value, "The API response is missing an audit event.");
  if (typeof row.fromStatus !== "string" || !isPrescriptionStatus(row.fromStatus)) {
    throw new ApiError(500, "The API returned an unsupported audit status.");
  }
  if (typeof row.toStatus !== "string" || !isPrescriptionStatus(row.toStatus)) {
    throw new ApiError(500, "The API returned an unsupported audit status.");
  }
  if (
    typeof row.id !== "string" ||
    typeof row.prescriptionId !== "string" ||
    typeof row.action !== "string" ||
    typeof row.actor !== "string"
  ) {
    throw new ApiError(500, "The API response is missing audit fields.");
  }
  return {
    id: row.id,
    prescriptionId: row.prescriptionId,
    action: row.action,
    fromStatus: row.fromStatus,
    toStatus: row.toStatus,
    actor: row.actor,
    occurredAt: typeof row.occurredAt === "string" ? row.occurredAt : "",
  };
}

export function parsePage<T>(
  payload: unknown,
  mapItem: (value: unknown) => T,
  page: number,
  pageSize: number,
): PagedResult<T> {
  if (Array.isArray(payload)) {
    return { items: payload.map(mapItem), total: payload.length, page, pageSize };
  }
  const record = asRecord(payload, "The API returned an unexpected list.");
  if (!Array.isArray(record.items)) throw new ApiError(500, "The API returned an unexpected list.");
  return {
    items: record.items.map(mapItem),
    total: typeof record.total === "number" ? record.total : record.items.length,
    page: typeof record.page === "number" ? record.page : page,
    pageSize: typeof record.pageSize === "number" ? record.pageSize : pageSize,
  };
}
