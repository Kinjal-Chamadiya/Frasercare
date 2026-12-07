import { Bell, ChevronDown, LogOut, Menu as MenuIcon, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { messageFromUnknown } from "../api/errors";
import { useAuth } from "../auth/AuthProvider";
import { auditActionLabel, statusLabel } from "../domain/status";
import { formatDateTime } from "../domain/format";
import type { AuditEvent } from "../domain/types";
import { CanadaFlag } from "./illustrations";
import { LocationSwitcher } from "./LocationSwitcher";
import { Menu, MenuItem, MenuNote } from "./Menu";
import { useServices } from "./ServicesProvider";

export function Header({ onMenu }: { onMenu: () => void }) {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [query, setQuery] = useState("");
  const display = user ?? {
    name: "Demo user",
    role: "Not signed in",
    initials: "FC",
    isDemo: true,
    username: "",
  };

  return (
    <header className="fc-header">
      <button type="button" className="fc-menu-toggle" aria-label="Open menu" onClick={onMenu}>
        <MenuIcon size={18} />
      </button>
      <Menu
        label="Add new"
        trigger={({ open, toggle }) => (
          <button type="button" className="fc-btn fc-btn-primary fc-btn-md" aria-expanded={open} aria-haspopup="menu" onClick={toggle}>
            <span className="fc-btn-glyph">
              <Plus size={16} />
            </span>
            <span className="fc-phone-hide">Add New</span>
            <ChevronDown size={16} />
          </button>
        )}
      >
        <MenuItem to="/prescriptions/new">Prescription</MenuItem>
        <MenuItem to="/patients">Patient</MenuItem>
        <MenuItem to="/doctors">Doctor</MenuItem>
        <MenuItem to="/drugs">Drug</MenuItem>
      </Menu>
      <form
        className="fc-search"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const value = query.trim();
          navigate(value ? `/prescriptions?search=${encodeURIComponent(value)}` : "/prescriptions");
        }}
      >
        <Search size={16} aria-hidden="true" />
        <label className="fc-sr" htmlFor="global-search">
          Search
        </label>
        <input
          id="global-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search patients, prescriptions, drugs..."
        />
      </form>
      <div className="fc-header-tools">
        <LocationSwitcher />
        <Menu
          label="Language"
          align="end"
          trigger={({ open, toggle }) => (
            <button type="button" className="fc-lang" aria-expanded={open} aria-haspopup="menu" onClick={toggle}>
              <CanadaFlag />
              <span className="fc-phone-hide">Canada (EN)</span>
              <ChevronDown size={14} />
            </button>
          )}
        >
          <MenuItem disabled>Canada (EN)</MenuItem>
          <MenuItem disabled>Français — coming soon</MenuItem>
        </Menu>
        <NotificationMenu />
        <Menu
          label="Account"
          align="end"
          trigger={({ open, toggle }) => (
            <button type="button" className="fc-user" aria-expanded={open} aria-haspopup="menu" onClick={toggle}>
              <span className="fc-avatar" aria-hidden="true">
                {display.initials}
              </span>
              <span className="fc-user-text">
                <span className="fc-user-name">{display.name}</span>
                <span className="fc-user-role">{display.role}</span>
              </span>
              <ChevronDown className="fc-phone-hide" size={16} />
            </button>
          )}
        >
          <MenuNote>
            {display.name}
            <br />
            {display.role}
            {display.isDemo ? " · Demo session" : ""}
          </MenuNote>
          <MenuItem
            onClick={() => {
              void signOut();
            }}
          >
            <LogOut size={16} /> Sign out
          </MenuItem>
        </Menu>
      </div>
    </header>
  );
}

function NotificationMenu() {
  return (
    <Menu
      label="Notifications"
      align="end"
      trigger={({ open, toggle }) => (
        <button type="button" className="fc-icon-button" aria-label="Notifications" aria-expanded={open} aria-haspopup="menu" onClick={toggle}>
          <Bell size={18} />
        </button>
      )}
    >
      <NotificationList />
    </Menu>
  );
}

function NotificationList() {
  const { api } = useServices();
  const [items, setItems] = useState<AuditEvent[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .listAudit({ page: 1, pageSize: 5 })
      .then((page) => {
        if (!active) return;
        setItems(page.items);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(messageFromUnknown(reason));
      });
    return () => {
      active = false;
    };
  }, [api]);

  if (error) return <MenuNote>{error}</MenuNote>;
  if (!items) return <MenuNote>Loading notifications…</MenuNote>;
  if (items.length === 0) return <MenuNote>You&apos;re all caught up.</MenuNote>;

  return (
    <div className="fc-note-list">
      {items.map((item) => (
        <MenuItem key={item.id} to={`/prescriptions/${item.prescriptionId}`}>
          <span>
            <strong>
              {item.prescriptionId} · {auditActionLabel(item.action)}
            </strong>
            <small>
              {statusLabel(item.fromStatus)} to {statusLabel(item.toStatus)} · {formatDateTime(item.occurredAt)}
            </small>
          </span>
        </MenuItem>
      ))}
    </div>
  );
}
