/**
 * P1-01 prescription contract.
 *
 * This workspace did not include a backend. When VITE_API_BASE_URL is set,
 * the app calls these routes with a Microsoft Entra access token.
 *
 * Status values are only Pending, InProgress, and Completed.
 * Create starts at Pending. The client posts only the next status.
 * Each successful status change must record an audit event on the server.
 *
 * POST /api/prescriptions
 *   { patientName, drugName }
 * GET  /api/prescriptions?search&status&from&to&page&pageSize
 * GET  /api/prescriptions/{id}
 * POST /api/prescriptions/{id}/status
 *   { status: "InProgress" | "Completed" }
 * PATCH /api/prescriptions/{id}
 *   { drugName }
 * GET  /api/audit-events?prescriptionId&page&pageSize
 *
 * Lists are newest first. Visit number, tests, schedule, days, referral,
 * fee, symptoms, and advice are not part of this contract.
 */

export const prescriptionPaths = {
  collection: "/api/prescriptions",
  byId: (id: string) => `/api/prescriptions/${encodeURIComponent(id)}`,
  status: (id: string) => `/api/prescriptions/${encodeURIComponent(id)}/status`,
  audit: "/api/audit-events",
} as const;

export const STATUS_CHANGE_ACTION = "PrescriptionStatusChanged";

/**
 * P1-02 pharmacy and location contract.
 * These routes are used only when VITE_API_BASE_URL is set.
 * Regulatory IDs are college or pharmacy licence numbers, not drug DINs.
 *
 * GET  /api/pharmacy
 * PUT  /api/pharmacy
 * GET  /api/locations
 * POST /api/locations
 * GET  /api/locations/{id}
 * PUT  /api/locations/{id}
 * PUT  /api/locations/{id}/holidays
 * DELETE /api/locations/{id}/holidays/{holidayId}
 */
export const pharmacyPaths = {
  profile: "/api/pharmacy",
  locations: "/api/locations",
  location: (id: string) => `/api/locations/${encodeURIComponent(id)}`,
  holidays: (locationId: string) => `/api/locations/${encodeURIComponent(locationId)}/holidays`,
  holiday: (locationId: string, holidayId: string) =>
    `/api/locations/${encodeURIComponent(locationId)}/holidays/${encodeURIComponent(holidayId)}`,
} as const;
