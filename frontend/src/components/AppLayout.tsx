import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

const COLLAPSE_KEY = "frasercare.sidebar";

export function AppLayout() {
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
        <main id="main" className="fc-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
