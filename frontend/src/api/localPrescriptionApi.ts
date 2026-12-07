import { STATUS_CHANGE_ACTION } from "./contract";
import { ApiError } from "./errors";
import type { PrescriptionApi } from "./prescriptionApi";
import { dateKey } from "../domain/format";
import { VANCOUVER_LOCATION_ID } from "../domain/pharmacy";
import { nextStatus, statusLabel, type PrescriptionStatus } from "../domain/status";
import type {
  AuditEvent,
  AuditQuery,
  CreatePrescriptionInput,
  PagedResult,
  Prescription,
  PrescriptionQuery,
} from "../domain/types";

const STORAGE_KEY = "frasercare.p1.store";

interface Store {
  prescriptions: Prescription[];
  auditEvents: AuditEvent[];
}

interface LocalOptions {
  seed?: boolean;
  now?: () => Date;
}

function daysAgo(now: Date, days: number): string {
  const copy = new Date(now.getTime());
  copy.setDate(copy.getDate() - days);
  return copy.toISOString();
}

function createSeed(now: Date): Store {
  const prescriptions: Prescription[] = [
    {
      id: "RX-10482",
      patientName: "Sarah Wilson (demo)",
      drugName: "Amoxicillin 500 mg",
      status: "Pending",
      createdAt: daysAgo(now, 0),
      locationId: VANCOUVER_LOCATION_ID,
      locationName: "Vancouver Branch",
    },
    {
      id: "RX-10471",
      patientName: "James Okonkwo (demo)",
      drugName: "Metformin 500 mg",
      status: "InProgress",
      createdAt: daysAgo(now, 1),
    },
    {
      id: "RX-10455",
      patientName: "Priya Nair (demo)",
      drugName: "Salbutamol inhaler",
      status: "Completed",
      createdAt: daysAgo(now, 3),
    },
    {
      id: "RX-10440",
      patientName: "Lucas Bergeron (demo)",
      drugName: "Ibuprofen 200 mg",
      status: "Pending",
      createdAt: daysAgo(now, 4),
    },
    {
      id: "RX-10428",
      patientName: "Emily MacDonald (demo)",
      drugName: "Atorvastatin 20 mg",
      status: "InProgress",
      createdAt: daysAgo(now, 6),
    },
    {
      id: "RX-10411",
      patientName: "Noah Tremblay (demo)",
      drugName: "Amoxicillin 500 mg",
      status: "Completed",
      createdAt: daysAgo(now, 8),
    },
  ];

  const auditEvents: AuditEvent[] = [
    {
      id: "AUD-1",
      prescriptionId: "RX-10471",
      action: STATUS_CHANGE_ACTION,
      fromStatus: "Pending",
      toStatus: "InProgress",
      actor: "Demo",
      occurredAt: daysAgo(now, 1),
    },
    {
      id: "AUD-2",
      prescriptionId: "RX-10455",
      action: STATUS_CHANGE_ACTION,
      fromStatus: "Pending",
      toStatus: "InProgress",
      actor: "Demo",
      occurredAt: daysAgo(now, 3),
    },
    {
      id: "AUD-3",
      prescriptionId: "RX-10455",
      action: STATUS_CHANGE_ACTION,
      fromStatus: "InProgress",
      toStatus: "Completed",
      actor: "Demo",
      occurredAt: daysAgo(now, 2),
    },
    {
      id: "AUD-4",
      prescriptionId: "RX-10428",
      action: STATUS_CHANGE_ACTION,
      fromStatus: "Pending",
      toStatus: "InProgress",
      actor: "Demo",
      occurredAt: daysAgo(now, 5),
    },
    {
      id: "AUD-5",
      prescriptionId: "RX-10411",
      action: STATUS_CHANGE_ACTION,
      fromStatus: "Pending",
      toStatus: "InProgress",
      actor: "Demo",
      occurredAt: daysAgo(now, 8),
    },
    {
      id: "AUD-6",
      prescriptionId: "RX-10411",
      action: STATUS_CHANGE_ACTION,
      fromStatus: "InProgress",
      toStatus: "Completed",
      actor: "Demo",
      occurredAt: daysAgo(now, 7),
    },
  ];

  return {
    prescriptions: prescriptions.map((item) => ({
      ...item,
      locationId: item.locationId ?? VANCOUVER_LOCATION_ID,
      locationName: item.locationName ?? "Vancouver Branch",
    })),
    auditEvents,
  };
}

function readStore(storage: Storage, now: () => Date, seed: boolean): Store {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Store;
      if (Array.isArray(parsed.prescriptions) && Array.isArray(parsed.auditEvents)) {
        let changed = false;
        parsed.prescriptions = parsed.prescriptions.map((item) => {
          if (item.locationId) return item;
          changed = true;
          return { ...item, locationId: VANCOUVER_LOCATION_ID, locationName: "Vancouver Branch" };
        });
        if (changed) storage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    } catch {
      // Replace a corrupt demo cache with a fresh one.
    }
  }
  const fresh = seed ? createSeed(now()) : { prescriptions: [], auditEvents: [] };
  storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

function paginate<T>(items: T[], page = 1, pageSize = 8): PagedResult<T> {
  const safePage = page > 0 ? page : 1;
  const safeSize = Math.min(100, pageSize > 0 ? pageSize : 8);
  const start = (safePage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    total: items.length,
    page: safePage,
    pageSize: safeSize,
  };
}

function nextId(items: Prescription[]): string {
  const numbers = items.map((item) => {
    const match = /^RX-(\d+)$/.exec(item.id);
    return match ? Number(match[1]) : 0;
  });
  return `RX-${Math.max(10482, ...numbers) + 1}`;
}

export function createLocalPrescriptionApi(storage: Storage, options: LocalOptions = {}): PrescriptionApi {
  const now = options.now ?? (() => new Date());
  const store = readStore(storage, now, options.seed !== false);
  let actor = "Demo";

  const save = () => storage.setItem(STORAGE_KEY, JSON.stringify(store));

  return {
    setActor(name: string) {
      actor = name;
    },
    async list(query: PrescriptionQuery) {
      const search = query.search?.trim().toLowerCase() ?? "";
      const filtered = store.prescriptions
        .filter((item) => {
          if (!search) return true;
          return (
            item.id.toLowerCase().includes(search) ||
            item.patientName.toLowerCase().includes(search) ||
            item.drugName.toLowerCase().includes(search)
          );
        })
        .filter((item) => (query.status ? item.status === query.status : true))
        .filter((item) => {
          const key = dateKey(item.createdAt);
          if (query.from && key < query.from) return false;
          if (query.to && key > query.to) return false;
          return true;
        })
        .filter((item) => (query.locationId ? item.locationId === query.locationId : true))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return paginate(filtered, query.page, query.pageSize);
    },
    async get(id: string) {
      const found = store.prescriptions.find((item) => item.id === id);
      if (!found) throw new ApiError(404, "Prescription was not found.");
      return found;
    },
    async create(input: CreatePrescriptionInput) {
      const patientName = input.patientName.trim();
      const drugName = input.drugName.trim();
      if (!patientName || !drugName) throw new ApiError(400, "Patient and medicine are required.");
      const prescription: Prescription = {
        id: nextId(store.prescriptions),
        patientName,
        drugName,
        status: "Pending",
        createdAt: now().toISOString(),
        locationId: input.locationId,
        locationName: input.locationName,
      };
      store.prescriptions.unshift(prescription);
      save();
      return prescription;
    },
    async updateMedicine(id: string, drugName: string) {
      const name = drugName.trim();
      if (!name) throw new ApiError(400, "Medicine is required.");
      const current = store.prescriptions.find((item) => item.id === id);
      if (!current) throw new ApiError(404, "Prescription was not found.");
      const updated: Prescription = { ...current, drugName: name };
      store.prescriptions = store.prescriptions.map((item) => (item.id === id ? updated : item));
      save();
      return updated;
    },
    async updateStatus(id: string, status: PrescriptionStatus) {
      const current = store.prescriptions.find((item) => item.id === id);
      if (!current) throw new ApiError(404, "Prescription was not found.");
      const expected = nextStatus(current.status);
      if (!expected || expected !== status) {
        throw new ApiError(
          409,
          expected
            ? `Move this prescription to ${statusLabel(expected)} before ${statusLabel(status)}.`
            : "Completed prescriptions cannot change status.",
        );
      }
      const event: AuditEvent = {
        id: crypto.randomUUID(),
        prescriptionId: id,
        action: STATUS_CHANGE_ACTION,
        fromStatus: current.status,
        toStatus: status,
        actor,
        occurredAt: now().toISOString(),
      };
      const updated: Prescription = { ...current, status };
      store.prescriptions = store.prescriptions.map((item) => (item.id === id ? updated : item));
      store.auditEvents.unshift(event);
      save();
      return updated;
    },
    async listAudit(query: AuditQuery) {
      const filtered = store.auditEvents
        .filter((event) =>
          query.prescriptionId
            ? event.prescriptionId.toLowerCase().includes(query.prescriptionId.toLowerCase())
            : true,
        )
        .sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
      return paginate(filtered, query.page, query.pageSize);
    },
  };
}
