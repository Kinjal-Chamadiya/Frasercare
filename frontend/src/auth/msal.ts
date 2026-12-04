import { PublicClientApplication } from "@azure/msal-browser";
import { isEntraConfigured, msalConfiguration } from "./config";

export const msalInstance = isEntraConfigured() ? new PublicClientApplication(msalConfiguration()) : null;

export let msalStartupError: string | null = null;

export async function prepareMsal(): Promise<void> {
  if (!msalInstance) return;
  try {
    await msalInstance.initialize();
    const result = await msalInstance.handleRedirectPromise();
    const account = result?.account ?? msalInstance.getAllAccounts()[0];
    if (account) msalInstance.setActiveAccount(account);
  } catch (error) {
    msalStartupError = error instanceof Error ? error.message : "Microsoft sign-in could not be started.";
  }
}
