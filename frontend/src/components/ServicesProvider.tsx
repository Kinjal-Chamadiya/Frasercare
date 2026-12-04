import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { createPrescriptionApi, type DataMode } from "../api/createPrescriptionApi";
import type { PrescriptionApi } from "../api/prescriptionApi";
import { useAuth } from "../auth/AuthProvider";

interface Services {
  api: PrescriptionApi;
  mode: DataMode;
}

const ServicesContext = createContext<Services | null>(null);

export function useServices(): Services {
  const value = useContext(ServicesContext);
  if (!value) throw new Error("ServicesProvider is missing.");
  return value;
}

export function ServicesProvider({ children }: { children: ReactNode }) {
  const services = useMemo(() => createPrescriptionApi(), []);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    services.api.setActor(user.name);
  }, [services, user]);

  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}
