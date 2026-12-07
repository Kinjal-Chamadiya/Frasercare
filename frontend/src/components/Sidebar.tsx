import {
  BarChart3,
  ChevronRight,
  Factory,
  LayoutDashboard,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pill,
  Receipt,
  ScrollText,
  Settings,
  ShoppingCart,
  Stethoscope,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { RxMark } from "./illustrations";

interface NavChild {
  label: string;
  to: string;
}

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon | "rx";
  children?: NavChild[];
}

const NAV: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard },
  { label: "Prescriptions", to: "/prescriptions", icon: "rx" },
  { label: "Patients", to: "/patients", icon: Users },
  { label: "Doctors", to: "/doctors", icon: Stethoscope },
  {
    label: "Manufacturers",
    to: "/manufacturers",
    icon: Factory,
    children: [
      { label: "Directory", to: "/manufacturers" },
      { label: "Contracts", to: "/manufacturers/contracts" },
    ],
  },
  { label: "Vendors", to: "/vendors", icon: Store },
  {
    label: "Drugs & Medicines",
    to: "/drugs",
    icon: Pill,
    children: [
      { label: "Catalogue", to: "/drugs" },
      { label: "Categories", to: "/drugs/categories" },
    ],
  },
  { label: "Sales", to: "/sales", icon: ShoppingCart },
  { label: "Purchases", to: "/purchases", icon: Receipt },
  {
    label: "Reports",
    to: "/reports",
    icon: BarChart3,
    children: [
      { label: "Overview", to: "/reports" },
      { label: "Dispensing", to: "/reports/dispensing" },
    ],
  },
  {
    label: "Inventory / Stock",
    to: "/inventory",
    icon: Package,
    children: [
      { label: "Stock levels", to: "/inventory" },
      { label: "Adjustments", to: "/inventory/adjustments" },
    ],
  },
  { label: "Audit Logs", to: "/audit-logs", icon: ScrollText },
  {
    label: "Settings",
    to: "/settings",
    icon: Settings,
    children: [
      { label: "Pharmacy Setup", to: "/settings/pharmacy" },
      { label: "Location Management", to: "/settings/locations" },
      { label: "Users & Roles", to: "/settings/users" },
    ],
  },
];

function childIsActive(pathname: string, child: NavChild, siblings: NavChild[]): boolean {
  if (pathname === child.to) return true;
  if (!pathname.startsWith(`${child.to}/`)) return false;
  return !siblings.some(
    (other) => other.to !== child.to && (pathname === other.to || pathname.startsWith(`${other.to}/`)),
  );
}

function isActive(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

function NavIcon({ icon }: { icon: NavItem["icon"] }) {
  if (icon === "rx") return <RxMark size={18} />;
  const Icon = icon;
  return <Icon size={18} strokeWidth={1.75} />;
}

export function Sidebar({
  mobileOpen,
  collapsed,
  onNavigate,
  onToggle,
}: {
  mobileOpen: boolean;
  collapsed: boolean;
  onNavigate: () => void;
  onToggle: () => void;
}) {
  const { pathname } = useLocation();
  const [openGroups, setOpenGroups] = useState<string[]>(() =>
    NAV.filter((item) => item.children && isActive(pathname, item.to)).map((item) => item.to),
  );

  return (
    <aside className={`fc-sidebar ${mobileOpen ? "is-open" : ""}`} aria-label="Primary">
      <div className="fc-brand">
        <Link to="/" onClick={onNavigate}>
          <img src="/frasercare-logo.png" alt="FraserCare" />
        </Link>
        <button
          type="button"
          className="fc-collapse"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={onToggle}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>
      <div className="fc-side-scroll">
      <nav className="fc-nav">
        {NAV.map((item) => {
          const active = isActive(pathname, item.to);
          const childOpen = item.children?.some((child) => childIsActive(pathname, child, item.children ?? [])) ?? false;
          const expanded = openGroups.includes(item.to) || childOpen;
          return (
            <div key={item.to} className="fc-nav-group">
              <div className={`fc-nav-item ${active ? "is-active" : ""}`}>
                <Link
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.label}
                  onClick={onNavigate}
                >
                  <NavIcon icon={item.icon} />
                  <span>{item.label}</span>
                </Link>
                {item.children ? (
                  <button
                    type="button"
                    className={`fc-chevron ${expanded ? "is-open" : ""}`}
                    aria-expanded={expanded}
                    aria-label={`${expanded ? "Collapse" : "Expand"} ${item.label}`}
                    onClick={() =>
                      setOpenGroups((current) =>
                        current.includes(item.to) ? current.filter((value) => value !== item.to) : [...current, item.to],
                      )
                    }
                  >
                    <ChevronRight size={16} />
                  </button>
                ) : null}
              </div>
              {item.children && expanded ? (
                <div className="fc-subnav">
                  {item.children.map((child) => (
                    <Link
                      key={child.to + child.label}
                      to={child.to}
                      className={childIsActive(pathname, child, item.children ?? []) ? "is-active" : undefined}
                      aria-current={childIsActive(pathname, child, item.children ?? []) ? "page" : undefined}
                      onClick={onNavigate}
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          );
        })}
      </nav>
      </div>
    </aside>
  );
}
