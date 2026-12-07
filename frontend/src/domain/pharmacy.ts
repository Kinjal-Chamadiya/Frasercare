export const PHARMACY_ID = "pharm-frasercare";
export const VANCOUVER_LOCATION_ID = "loc-vancouver";
export const TORONTO_LOCATION_ID = "loc-toronto";

export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

export const PROVINCES = [
  ["AB", "Alberta"],
  ["BC", "British Columbia"],
  ["MB", "Manitoba"],
  ["NB", "New Brunswick"],
  ["NL", "Newfoundland and Labrador"],
  ["NS", "Nova Scotia"],
  ["NT", "Northwest Territories"],
  ["NU", "Nunavut"],
  ["ON", "Ontario"],
  ["PE", "Prince Edward Island"],
  ["QC", "Quebec"],
  ["SK", "Saskatchewan"],
  ["YT", "Yukon"],
] as const;

export const TIME_ZONES = [
  ["America/Vancouver", "America/Vancouver (PST)"],
  ["America/Edmonton", "America/Edmonton (MST)"],
  ["America/Regina", "America/Regina (CST)"],
  ["America/Winnipeg", "America/Winnipeg (CST)"],
  ["America/Toronto", "America/Toronto (EST)"],
  ["America/Halifax", "America/Halifax (AST)"],
  ["America/St_Johns", "America/St_Johns (NST)"],
] as const;

export interface DayHours {
  day: Weekday;
  open: boolean;
  opensAt: string;
  closesAt: string;
}

export interface Holiday {
  id: string;
  locationId: string;
  name: string;
  date: string;
  closed: boolean;
}

export interface PharmacyProfile {
  id: string;
  legalName: string;
  operatingName: string;
  phone: string;
  fax: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
  regulatoryId: string;
  pharmacistInCharge: string;
  timeZone: string;
}

export type LocationStatus = "Active" | "Inactive";

export interface PharmacyLocation {
  id: string;
  pharmacyId: string;
  name: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
  fax: string;
  email: string;
  regulatoryId: string;
  pharmacistInCharge: string;
  timeZone: string;
  status: LocationStatus;
  hours: DayHours[];
  holidays: Holiday[];
}

export interface FieldErrors {
  [key: string]: string | undefined;
}

export function provinceLabel(code: string): string {
  const match = PROVINCES.find(([value]) => value === code);
  return match ? `${match[1]} (${match[0]})` : code;
}

export function timeZoneLabel(value: string): string {
  const match = TIME_ZONES.find(([zone]) => zone === value);
  return match ? match[1] : value;
}

export function defaultHours(closedWeekend = false): DayHours[] {
  return WEEKDAYS.map((day) => {
    if (day === "Sunday" || (closedWeekend && day === "Saturday")) {
      return { day, open: false, opensAt: "", closesAt: "" };
    }
    if (day === "Saturday") return { day, open: true, opensAt: "10:00", closesAt: "16:00" };
    return { day, open: true, opensAt: "09:00", closesAt: "18:00" };
  });
}

export function torontoHours(): DayHours[] {
  return WEEKDAYS.map((day) => {
    if (day === "Saturday" || day === "Sunday") return { day, open: false, opensAt: "", closesAt: "" };
    return { day, open: true, opensAt: "08:00", closesAt: "17:00" };
  });
}

function holiday(id: string, locationId: string, name: string, date: string): Holiday {
  return { id, locationId, name, date, closed: true };
}

export function demoProfile(): PharmacyProfile {
  return {
    id: PHARMACY_ID,
    legalName: "FraserCare Pharmacy Inc.",
    operatingName: "FraserCare Pharmacy",
    phone: "604-555-0100",
    fax: "604-555-0101",
    email: "pharmacy@example.com",
    addressLine1: "1000 Granville Street",
    addressLine2: "Suite 200",
    city: "Vancouver",
    province: "BC",
    postalCode: "V6Z 1L2",
    regulatoryId: "BCP123456",
    pharmacistInCharge: "Dr. Michael Carter",
    timeZone: "America/Vancouver",
  };
}

export function demoLocations(): PharmacyLocation[] {
  return [
    {
      id: VANCOUVER_LOCATION_ID,
      pharmacyId: PHARMACY_ID,
      name: "Vancouver Branch",
      addressLine1: "1000 Granville Street",
      addressLine2: "Suite 200",
      city: "Vancouver",
      province: "BC",
      postalCode: "V6Z 1L2",
      phone: "604-555-0100",
      fax: "604-555-0101",
      email: "pharmacy@example.com",
      regulatoryId: "BCP123456",
      pharmacistInCharge: "Dr. Michael Carter",
      timeZone: "America/Vancouver",
      status: "Active",
      hours: defaultHours(),
      holidays: [
        holiday("hol-xmas", VANCOUVER_LOCATION_ID, "Christmas Day", "2026-12-25"),
        holiday("hol-newyear", VANCOUVER_LOCATION_ID, "New Year's Day", "2027-01-01"),
        holiday("hol-canada", VANCOUVER_LOCATION_ID, "Canada Day", "2027-07-01"),
      ],
    },
    {
      id: TORONTO_LOCATION_ID,
      pharmacyId: PHARMACY_ID,
      name: "Toronto Branch",
      addressLine1: "200 King Street West",
      addressLine2: "Suite 800",
      city: "Toronto",
      province: "ON",
      postalCode: "M5H 1A1",
      phone: "416-555-0199",
      fax: "416-555-0198",
      email: "toronto@example.com",
      regulatoryId: "OCP654321",
      pharmacistInCharge: "Dr. Amira Hassan",
      timeZone: "America/Toronto",
      status: "Active",
      hours: torontoHours(),
      holidays: [holiday("hol-canada-to", TORONTO_LOCATION_ID, "Canada Day", "2027-07-01")],
    },
  ];
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length === 10 || (digits.length === 11 && digits.startsWith("1"));
}

export function isPostalCode(value: string): boolean {
  return /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ ]?\d[ABCEGHJ-NPRSTV-Z]\d$/i.test(value.trim());
}

export function formatPostalCode(value: string): string {
  const compact = value.toUpperCase().replace(/\s/g, "");
  if (compact.length !== 6) return value.trim().toUpperCase();
  return `${compact.slice(0, 3)} ${compact.slice(3)}`;
}

function minutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

export function formatClock(value: string): string {
  const total = minutes(value);
  if (total === null) return "--";
  const hour = Math.floor(total / 60);
  const minute = total % 60;
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${suffix}`;
}

export function formatHolidayDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat("en-CA", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function hoursSummary(hours: DayHours[]): string {
  const openDays = hours.filter((day) => day.open);
  if (openDays.length === 0) return "Closed";
  const first = openDays[0];
  if (!first) return "Closed";
  const same = openDays.every((day) => day.opensAt === first.opensAt && day.closesAt === first.closesAt);
  if (!same) return "Custom hours";
  return `${formatClock(first.opensAt)} – ${formatClock(first.closesAt)}`;
}

export function validateContact(input: {
  legalName?: string;
  operatingName?: string;
  locationName?: string;
  phone: string;
  fax: string;
  email: string;
  addressLine1: string;
  city: string;
  province: string;
  postalCode: string;
  regulatoryId: string;
  pharmacistInCharge: string;
  timeZone: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (input.legalName !== undefined && !input.legalName.trim()) errors.legalName = "Enter the legal name.";
  if (input.operatingName !== undefined && !input.operatingName.trim()) errors.operatingName = "Enter the operating name.";
  if (input.locationName !== undefined && !input.locationName.trim()) errors.locationName = "Enter the location name.";
  if (input.phone.trim() && !isPhone(input.phone)) errors.phone = "Enter a 10-digit phone number.";
  if (input.fax.trim() && !isPhone(input.fax)) errors.fax = "Enter a 10-digit fax number.";
  if (input.email.trim() && !isEmail(input.email)) errors.email = "Enter a valid email address.";
  if (!input.addressLine1.trim()) errors.addressLine1 = "Enter address line 1.";
  if (!input.city.trim()) errors.city = "Enter the city.";
  if (!input.province) errors.province = "Choose a province or territory.";
  if (!input.postalCode.trim()) errors.postalCode = "Enter the postal code.";
  else if (!isPostalCode(input.postalCode)) errors.postalCode = "Use a Canadian postal code, such as V6Z 1L2.";
  if (!input.regulatoryId.trim()) errors.regulatoryId = "Enter the college or licence number.";
  if (!input.pharmacistInCharge.trim()) errors.pharmacistInCharge = "Enter the pharmacist in charge.";
  if (!input.timeZone) errors.timeZone = "Choose a time zone.";
  return errors;
}

export function validateHours(hours: DayHours[]): string | null {
  for (const day of hours) {
    if (!day.open) continue;
    const opens = minutes(day.opensAt);
    const closes = minutes(day.closesAt);
    if (opens === null || closes === null) return `Enter opening and closing times for ${day.day}.`;
    if (opens >= closes) return `${day.day} must close after it opens.`;
  }
  return null;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.values(errors).some(Boolean);
}
