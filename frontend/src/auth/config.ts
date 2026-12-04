import type { Configuration } from "@azure/msal-browser";

export function isEntraConfigured(): boolean {
  return Boolean(import.meta.env.VITE_ENTRA_CLIENT_ID?.trim() && import.meta.env.VITE_ENTRA_AUTHORITY?.trim());
}

export function loginScopes(): string[] {
  const scope = import.meta.env.VITE_ENTRA_API_SCOPE?.trim();
  return scope ? ["openid", "profile", scope] : ["openid", "profile"];
}

export function apiScopes(): string[] {
  const scope = import.meta.env.VITE_ENTRA_API_SCOPE?.trim();
  return scope ? [scope] : [];
}

export function msalConfiguration(): Configuration {
  return {
    auth: {
      clientId: import.meta.env.VITE_ENTRA_CLIENT_ID.trim(),
      authority: import.meta.env.VITE_ENTRA_AUTHORITY.trim(),
      redirectUri: import.meta.env.VITE_ENTRA_REDIRECT_URI?.trim() || window.location.origin,
    },
    cache: {
      cacheLocation: "sessionStorage",
    },
  };
}
