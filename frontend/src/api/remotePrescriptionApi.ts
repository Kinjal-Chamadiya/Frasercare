import { prescriptionPaths } from "./contract";
import { ApiError } from "./errors";
import { apiRequest, type RequestFn } from "./http";
import { parseAuditEvent, parsePage, parsePrescription } from "./parse";
import type { PrescriptionApi } from "./prescriptionApi";
import type { AuditQuery, CreatePrescriptionInput, PrescriptionQuery } from "../domain/types";
import type { PrescriptionStatus } from "../domain/status";

function pageOf(query: { page?: number; pageSize?: number }): { page: number; pageSize: number } {
  return {
    page: query.page && query.page > 0 ? query.page : 1,
    pageSize: query.pageSize && query.pageSize > 0 ? query.pageSize : 8,
  };
}

function prescriptionQuery(query: PrescriptionQuery): string {
  const { page, pageSize } = pageOf(query);
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.status) params.set("status", query.status);
  if (query.from) params.set("from", query.from);
  if (query.to) params.set("to", query.to);
  if (query.locationId) params.set("locationId", query.locationId);
  params.set("page", String(page));
  params.set("pageSize", String(pageSize));
  return params.toString();
}

function auditQuery(query: AuditQuery): string {
  const { page, pageSize } = pageOf(query);
  const params = new URLSearchParams();
  if (query.prescriptionId) params.set("prescriptionId", query.prescriptionId);
  params.set("page", String(page));
  params.set("pageSize", String(pageSize));
  return params.toString();
}

export class RemotePrescriptionApi implements PrescriptionApi {
  constructor(private readonly request: RequestFn = apiRequest) {}

  setActor(): void {
    return undefined;
  }

  async list(query: PrescriptionQuery) {
    const { page, pageSize } = pageOf(query);
    const payload = await this.request<unknown>(`${prescriptionPaths.collection}?${prescriptionQuery(query)}`);
    return parsePage(payload, parsePrescription, page, pageSize);
  }

  async get(id: string) {
    return parsePrescription(await this.request<unknown>(prescriptionPaths.byId(id)));
  }

  async create(input: CreatePrescriptionInput) {
    return parsePrescription(
      await this.request<unknown>(prescriptionPaths.collection, {
        method: "POST",
        body: JSON.stringify({
          patientName: input.patientName.trim(),
          drugName: input.drugName.trim(),
          ...(input.locationId
            ? { locationId: input.locationId, locationName: input.locationName ?? "" }
            : {}),
        }),
      }),
    );
  }

  async updateMedicine(id: string, drugName: string) {
    const name = drugName.trim();
    if (!name) throw new ApiError(400, "Medicine is required.");
    return parsePrescription(
      await this.request<unknown>(prescriptionPaths.byId(id), {
        method: "PATCH",
        body: JSON.stringify({ drugName: name }),
      }),
    );
  }

  async updateStatus(id: string, status: PrescriptionStatus) {
    return parsePrescription(
      await this.request<unknown>(prescriptionPaths.status(id), {
        method: "POST",
        body: JSON.stringify({ status }),
      }),
    );
  }

  async listAudit(query: AuditQuery) {
    const { page, pageSize } = pageOf(query);
    const payload = await this.request<unknown>(`${prescriptionPaths.audit}?${auditQuery(query)}`);
    return parsePage(payload, parseAuditEvent, page, pageSize);
  }
}
