import { describe, expect, it } from "vitest";
import { VANCOUVER_LOCATION_ID } from "../domain/pharmacy";
import { createLocalPharmacyApi } from "./localPharmacyApi";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("local pharmacy setup", () => {
  it("saves pharmacy details and keeps each location's hours separate", async () => {
    const api = createLocalPharmacyApi(memoryStorage());
    const profile = await api.getProfile();
    const saved = await api.saveProfile({ ...profile, legalName: "FraserCare Pharmacy Inc." });
    expect(saved.legalName).toBe("FraserCare Pharmacy Inc.");

    const vancouver = await api.getLocation(VANCOUVER_LOCATION_ID);
    const sunday = vancouver.hours.find((day) => day.day === "Sunday");
    expect(sunday?.open).toBe(false);
    await api.saveLocation({
      ...vancouver,
      hours: vancouver.hours.map((day) => (day.day === "Sunday" ? { ...day, open: true, opensAt: "11:00", closesAt: "15:00" } : day)),
    });
    const locations = await api.listLocations();
    const toronto = locations.find((location) => location.name === "Toronto Branch");
    expect(toronto?.hours.find((day) => day.day === "Sunday")?.open).toBe(false);
    expect((await api.getLocation(VANCOUVER_LOCATION_ID)).hours.find((day) => day.day === "Sunday")?.open).toBe(true);
  });
});
