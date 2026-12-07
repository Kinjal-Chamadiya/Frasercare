import { createLocalPharmacyApi } from "./localPharmacyApi";
import type { PharmacyApi } from "./pharmacyApi";
import { RemotePharmacyApi } from "./remotePharmacyApi";

export function createPharmacyApi(): PharmacyApi {
  const base = import.meta.env.VITE_API_BASE_URL?.trim();
  if (base) return new RemotePharmacyApi();
  return createLocalPharmacyApi(window.sessionStorage);
}
