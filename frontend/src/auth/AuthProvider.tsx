import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { useMsal } from "@azure/msal-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { setAccessTokenProvider } from "../api/http";
import { apiScopes, loginScopes } from "./config";
import { DEMO_SESSION_KEY, DEMO_USER } from "./demoUser";
import type { AuthContextValue, AuthUser } from "./types";

const AuthContext = createContext<AuthContextValue | null>(null);

function initialsFor(name: string): string {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "");
  return letters.join("") || "FC";
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("AuthProvider is missing.");
  return value;
}

export function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    sessionStorage.getItem(DEMO_SESSION_KEY) === "1" ? DEMO_USER : null,
  );

  const signInDemo = useCallback(() => {
    sessionStorage.setItem(DEMO_SESSION_KEY, "1");
    setUser(DEMO_USER);
  }, []);

  const signOut = useCallback(async () => {
    sessionStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
  }, []);

  const signInWithMicrosoft = useCallback(async () => {
    throw new Error("Microsoft Entra ID is not configured.");
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready: true,
      entraConfigured: false,
      signInWithMicrosoft,
      signInDemo,
      signOut,
    }),
    [user, signInWithMicrosoft, signInDemo, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function EntraAuthProvider({ children }: { children: ReactNode }) {
  const { instance, accounts } = useMsal();
  const account = instance.getActiveAccount() ?? accounts[0] ?? null;

  const user = useMemo<AuthUser | null>(() => {
    if (!account) return null;
    const claims = account.idTokenClaims ?? {};
    const claimName = typeof claims.name === "string" ? claims.name : "";
    const name = account.name || claimName || account.username;
    const roles = Array.isArray(claims.roles) ? claims.roles.filter((role): role is string => typeof role === "string") : [];
    return {
      name,
      role: roles[0] ?? "Signed in",
      initials: initialsFor(name),
      username: account.username,
      isDemo: false,
    };
  }, [account]);

  useEffect(() => {
    setAccessTokenProvider(async () => {
      const active = instance.getActiveAccount() ?? instance.getAllAccounts()[0];
      const scopes = apiScopes();
      if (!active || scopes.length === 0) return null;
      try {
        const result = await instance.acquireTokenSilent({ account: active, scopes });
        return result.accessToken;
      } catch (error) {
        if (error instanceof InteractionRequiredAuthError) {
          await instance.acquireTokenRedirect({ account: active, scopes });
        }
        return null;
      }
    });
    return () => setAccessTokenProvider(async () => null);
  }, [instance, account]);

  const signInWithMicrosoft = useCallback(async () => {
    await instance.loginRedirect({ scopes: loginScopes() });
  }, [instance]);

  const signInDemo = useCallback(() => {
    return undefined;
  }, []);

  const signOut = useCallback(async () => {
    await instance.logoutRedirect();
  }, [instance]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready: true,
      entraConfigured: true,
      signInWithMicrosoft,
      signInDemo,
      signOut,
    }),
    [user, signInWithMicrosoft, signInDemo, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
