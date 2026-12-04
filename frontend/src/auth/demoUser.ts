import type { AuthUser } from "./types";

export const DEMO_USER: AuthUser = {
  name: "Demo",
  role: "Pharmacist",
  initials: "PMS",
  username: "demo.pharmacist@frasercare.local",
  isDemo: true,
};

export const DEMO_SESSION_KEY = "frasercare.demo-session";
