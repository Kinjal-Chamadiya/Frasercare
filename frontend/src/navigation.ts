export interface ComingSoonRoute {
  path: string;
  title: string;
}

export const comingSoonRoutes: ComingSoonRoute[] = [
  { path: "/patients", title: "Patients" },
  { path: "/doctors", title: "Doctors" },
  { path: "/manufacturers", title: "Manufacturers" },
  { path: "/manufacturers/contracts", title: "Manufacturer contracts" },
  { path: "/vendors", title: "Vendors" },
  { path: "/drugs", title: "Drugs & Medicines" },
  { path: "/drugs/categories", title: "Medicine categories" },
  { path: "/sales", title: "Sales" },
  { path: "/purchases", title: "Purchases" },
  { path: "/reports", title: "Reports" },
  { path: "/reports/dispensing", title: "Dispensing report" },
  { path: "/inventory", title: "Inventory / Stock" },
  { path: "/inventory/adjustments", title: "Stock adjustments" },
  { path: "/settings/users", title: "Users & Roles" },
];

export function titleForPath(pathname: string): string | undefined {
  return comingSoonRoutes.find((route) => route.path === pathname)?.title;
}
