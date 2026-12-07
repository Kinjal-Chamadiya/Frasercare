import { ApiError } from "./errors";
import type { PharmacyApi } from "./pharmacyApi";
import {
  demoLocations,
  demoProfile,
  formatPostalCode,
  PHARMACY_ID,
  VANCOUVER_LOCATION_ID,
  type Holiday,
  type PharmacyLocation,
  type PharmacyProfile,
} from "../domain/pharmacy";

const STORAGE_KEY = "frasercare.p1.pharmacy";
const SELECTED_KEY = "frasercare.p1.location";

interface PharmacyStore {
  profile: PharmacyProfile;
  locations: PharmacyLocation[];
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function readStore(storage: Storage): PharmacyStore {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as PharmacyStore;
      if (parsed.profile && Array.isArray(parsed.locations) && parsed.locations.length > 0) return parsed;
    } catch {
      // Replace a corrupt demo cache with the fictional seed.
    }
  }
  const fresh = { profile: demoProfile(), locations: demoLocations() };
  storage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

export function createLocalPharmacyApi(storage: Storage): PharmacyApi {
  const store = readStore(storage);
  let selected = storage.getItem(SELECTED_KEY) || VANCOUVER_LOCATION_ID;
  if (!store.locations.some((location) => location.id === selected)) selected = store.locations[0]?.id ?? VANCOUVER_LOCATION_ID;
  let revision = 0;
  const listeners = new Set<() => void>();

  const persist = () => {
    storage.setItem(STORAGE_KEY, JSON.stringify(store));
    revision += 1;
    listeners.forEach((listener) => listener());
  };

  const requireLocation = (id: string) => {
    const location = store.locations.find((item) => item.id === id);
    if (!location) throw new ApiError(404, "Location was not found.");
    return location;
  };

  return {
    async getProfile() {
      return clone(store.profile);
    },
    async saveProfile(profile) {
      store.profile = {
        ...profile,
        id: PHARMACY_ID,
        legalName: profile.legalName.trim(),
        operatingName: profile.operatingName.trim(),
        postalCode: formatPostalCode(profile.postalCode),
      };
      persist();
      return clone(store.profile);
    },
    async listLocations() {
      return clone(store.locations);
    },
    async getLocation(id) {
      return clone(requireLocation(id));
    },
    async saveLocation(location) {
      const current = requireLocation(location.id);
      const next: PharmacyLocation = {
        ...location,
        pharmacyId: current.pharmacyId,
        postalCode: formatPostalCode(location.postalCode),
      };
      store.locations = store.locations.map((item) => (item.id === location.id ? next : item));
      persist();
      return clone(next);
    },
    async createLocation(location) {
      const created: PharmacyLocation = {
        ...location,
        id: `loc-${crypto.randomUUID()}`,
        pharmacyId: PHARMACY_ID,
        postalCode: formatPostalCode(location.postalCode),
        holidays: location.holidays.map((holiday) => ({ ...holiday })),
      };
      created.holidays = created.holidays.map((holiday) => ({ ...holiday, locationId: created.id }));
      store.locations.push(created);
      persist();
      return clone(created);
    },
    async saveHoliday(holiday) {
      const location = requireLocation(holiday.locationId);
      const next: Holiday = { ...holiday, id: holiday.id || crypto.randomUUID(), name: holiday.name.trim() };
      const exists = location.holidays.some((item) => item.id === next.id);
      location.holidays = exists
        ? location.holidays.map((item) => (item.id === next.id ? next : item))
        : [...location.holidays, next];
      persist();
      return clone(next);
    },
    async deleteHoliday(locationId, holidayId) {
      const location = requireLocation(locationId);
      location.holidays = location.holidays.filter((item) => item.id !== holidayId);
      persist();
    },
    getSnapshot() {
      return `${selected}|${revision}`;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    selectedLocationId() {
      return selected;
    },
    selectLocation(id) {
      requireLocation(id);
      selected = id;
      storage.setItem(SELECTED_KEY, id);
      listeners.forEach((listener) => listener());
    },
  };
}
