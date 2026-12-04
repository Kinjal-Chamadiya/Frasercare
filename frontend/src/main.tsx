import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import { MsalProvider } from "@azure/msal-react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { DemoAuthProvider, EntraAuthProvider } from "./auth/AuthProvider";
import { msalInstance, prepareMsal } from "./auth/msal";
import "./styles/global.css";

async function bootstrap(): Promise<void> {
  await prepareMsal();
  const rootElement = document.getElementById("root");
  if (!rootElement) throw new Error("Root element was not found.");
  createRoot(rootElement).render(
    <StrictMode>
      <BrowserRouter>
        {msalInstance ? (
          <MsalProvider instance={msalInstance}>
            <EntraAuthProvider>
              <App />
            </EntraAuthProvider>
          </MsalProvider>
        ) : (
          <DemoAuthProvider>
            <App />
          </DemoAuthProvider>
        )}
      </BrowserRouter>
    </StrictMode>,
  );
}

void bootstrap();
