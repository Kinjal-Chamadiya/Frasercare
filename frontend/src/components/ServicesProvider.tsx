import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { createPharmacyApi } from "../api/createPharmacyApi";
import { createPrescriptionApi, type DataMode } from "../api/createPrescriptionApi";
import type { PharmacyApi } from "../api/pharmacyApi";
import type { PrescriptionApi } from "../api/prescriptionApi";
import { useAuth } from "../auth/AuthProvider";

interface Services {
  api: PrescriptionApi;
  pharmacy: PharmacyApi;
  mode: DataMode;
}

const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const value = useContext(ServicesContext);
  if (!value) throw new Error("ServicesProvider is missing.");
  return value;
}

export function usePharmacySelection(): { locationId: string; revision: number } {
  const { pharmacy } = useServices();
  const snapshot = useSyncExternalStore(pharmacy.subscribe, pharmacy.getSnapshot, pharmacy.getSnapshot);
  const [locationId = "", revision = "0"] = snapshot.split("|");
  return { locationId, revision: Number(revision) || 0 };
}

export function ServicesProvider({ children }: { children: ReactNode }) {
  const services = useMemo(
    () => ({ ...createPrescriptionApi(), pharmacy: createPharmacyApi() }),
    [],
  );
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    services.api.setActor(user.name);
  }, [services, user]);

  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}
