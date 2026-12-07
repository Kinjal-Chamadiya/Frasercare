import { pharmacyPaths } from "./contract";
import { ApiError } from "./errors";
import { apiRequest, type RequestFn } from "./http";
import type { PharmacyApi } from "./pharmacyApi";
import {
  formatPostalCode,
  VANCOUVER_LOCATION_ID,
  type Holiday,
  type PharmacyLocation,
  type PharmacyProfile,
} from "../domain/pharmacy";

const SELECTED_KEY = "frasercare.p1.location";

function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (!value || typeof value !== "object") throw new ApiError(500, message);
  return value as Record<string, unknown>;
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function parseProfile(value: unknown): PharmacyProfile {
  const row = asRecord(value, "The API response is missing the pharmacy profile.");
  if (typeof row.id !== "string") throw new ApiError(500, "The API response is missing the pharmacy id.");
  return {
    id: row.id,
    legalName: text(row.legalName),
    operatingName: text(row.operatingName),
    phone: text(row.phone),
    fax: text(row.fax),
    email: text(row.email),
    addressLine1: text(row.addressLine1),
    addressLine2: text(row.addressLine2),
    city: text(row.city),
    province: text(row.province),
    postalCode: text(row.postalCode),
    regulatoryId: text(row.regulatoryId),
    pharmacistInCharge: text(row.pharmacistInCharge),
    timeZone: text(row.timeZone),
  };
}

function parseLocation(value: unknown): PharmacyLocation {
  const row = asRecord(value, "The API response is missing a location.");
  if (typeof row.id !== "string") throw new ApiError(500, "The API response is missing the location id.");
  const locationId = row.id;
  const hours = Array.isArray(row.hours) ? row.hours : [];
  const holidays = Array.isArray(row.holidays) ? row.holidays : [];
  return {
    id: locationId,
    pharmacyId: text(row.pharmacyId),
    name: text(row.name),
    addressLine1: text(row.addressLine1),
    addressLine2: text(row.addressLine2),
    city: text(row.city),
    province: text(row.province),
    postalCode: text(row.postalCode),
    phone: text(row.phone),
    fax: text(row.fax),
    email: text(row.email),
    regulatoryId: text(row.regulatoryId),
    pharmacistInCharge: text(row.pharmacistInCharge),
    timeZone: text(row.timeZone),
    status: row.status === "Inactive" ? "Inactive" : "Active",
    hours: hours.map((item) => {
      const day = asRecord(item, "The API returned an incomplete operating day.");
      return {
        day: text(day.day) as PharmacyLocation["hours"][number]["day"],
        open: day.open === true,
        opensAt: text(day.opensAt),
        closesAt: text(day.closesAt),
      };
    }),
    holidays: holidays.map((item) => {
      const holiday = asRecord(item, "The API returned an incomplete holiday.");
      return {
        id: text(holiday.id),
        locationId: text(holiday.locationId) || locationId,
        name: text(holiday.name),
        date: text(holiday.date),
        closed: holiday.closed !== false,
      };
    }),
  };
}

export class RemotePharmacyApi implements PharmacyApi {
  private revision = 0;
  private readonly listeners = new Set<() => void>();

  constructor(
    private readonly request: RequestFn = apiRequest,
    private readonly storage: Storage = window.sessionStorage,
  ) {}

  private emit(): void {
    this.revision += 1;
    this.listeners.forEach((listener) => listener());
  }

  async getProfile() {
    return parseProfile(await this.request<unknown>(pharmacyPaths.profile));
  }

  async saveProfile(profile: PharmacyProfile) {
    const saved = parseProfile(
      await this.request<unknown>(pharmacyPaths.profile, {
        method: "PUT",
        body: JSON.stringify({ ...profile, postalCode: formatPostalCode(profile.postalCode) }),
      }),
    );
    this.emit();
    return saved;
  }

  async listLocations() {
    const payload = await this.request<unknown>(pharmacyPaths.locations);
    const rows = Array.isArray(payload) ? payload : asRecord(payload, "The API returned an unexpected location list.").items;
    if (!Array.isArray(rows)) throw new ApiError(500, "The API returned an unexpected location list.");
    return rows.map(parseLocation);
  }

  async getLocation(id: string) {
    return parseLocation(await this.request<unknown>(pharmacyPaths.location(id)));
  }

  async saveLocation(location: PharmacyLocation) {
    const saved = parseLocation(
      await this.request<unknown>(pharmacyPaths.location(location.id), {
        method: "PUT",
        body: JSON.stringify({ ...location, postalCode: formatPostalCode(location.postalCode) }),
      }),
    );
    this.emit();
    return saved;
  }

  async createLocation(location: Omit<PharmacyLocation, "id">) {
    const saved = parseLocation(
      await this.request<unknown>(pharmacyPaths.locations, {
        method: "POST",
        body: JSON.stringify({ ...location, postalCode: formatPostalCode(location.postalCode) }),
      }),
    );
    this.emit();
    return saved;
  }

  async saveHoliday(holiday: Holiday) {
    const saved = await this.request<unknown>(pharmacyPaths.holidays(holiday.locationId), {
      method: "PUT",
      body: JSON.stringify(holiday),
    });
    this.emit();
    const row = asRecord(saved, "The API response is missing the holiday.");
    return {
      id: text(row.id) || holiday.id,
      locationId: holiday.locationId,
      name: text(row.name) || holiday.name,
      date: text(row.date) || holiday.date,
      closed: row.closed !== false,
    };
  }

  async deleteHoliday(locationId: string, holidayId: string) {
    await this.request<unknown>(pharmacyPaths.holiday(locationId, holidayId), { method: "DELETE" });
    this.emit();
  }

  getSnapshot() {
    return `${this.selectedLocationId()}|${this.revision}`;
  }

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  selectedLocationId() {
    return this.storage.getItem(SELECTED_KEY) || VANCOUVER_LOCATION_ID;
  }

  selectLocation(id: string) {
    this.storage.setItem(SELECTED_KEY, id);
    this.listeners.forEach((listener) => listener());
  }
}
