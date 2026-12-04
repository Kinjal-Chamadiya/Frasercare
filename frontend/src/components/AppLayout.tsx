import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { useServices } from "./ServicesProvider";

const COLLAPSE_KEY = "frasercare.sidebar";

export function AppLayout() {
  const { mode } = useServices();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
  }, [collapsed]);

  return (
    <div className={`fc-shell ${collapsed ? "is-collapsed" : ""} ${mobileOpen ? "is-mobile-open" : ""}`}>
      <a className="fc-skip" href="#main">
        Skip to content
      </a>
      <Sidebar
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onNavigate={() => setMobileOpen(false)}
        onToggle={() => setCollapsed((value) => !value)}
      />
      {mobileOpen ? (
        <button type="button" className="fc-scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />
      ) : null}
      <div className="fc-main">
        <Header onMenu={() => setMobileOpen(true)} />
        {mode === "local" ? (
          <p className="fc-banner" role="status">
            Demo data mode. Entra ID and the prescription API are not configured, so records stay in this browser.
            Every patient shown here is fictional.
          </p>
        ) : null}
        <main id="main" className="fc-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
