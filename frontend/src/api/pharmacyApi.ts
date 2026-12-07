import type { Holiday, PharmacyLocation, PharmacyProfile } from "../domain/pharmacy";

export interface PharmacyApi {
  getProfile(): Promise<PharmacyProfile>;
  saveProfile(profile: PharmacyProfile): Promise<PharmacyProfile>;
  listLocations(): Promise<PharmacyLocation[]>;
  getLocation(id: string): Promise<PharmacyLocation>;
  saveLocation(location: PharmacyLocation): Promise<PharmacyLocation>;
  createLocation(location: Omit<PharmacyLocation, "id">): Promise<PharmacyLocation>;
  saveHoliday(holiday: Holiday): Promise<Holiday>;
  deleteHoliday(locationId: string, holidayId: string): Promise<void>;
  getSnapshot(): string;
  subscribe(listener: () => void): () => void;
  selectedLocationId(): string;
  selectLocation(id: string): void;
}
