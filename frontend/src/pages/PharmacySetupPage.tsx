import { CalendarDays, Clock3, Info, Mail, MapPin, Phone, Printer, Shield, Store } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { messageFromUnknown } from "../api/errors";
import { Button } from "../components/Button";
import { HolidayDialog } from "../components/HolidayDialog";
import { HoursEditor } from "../components/HoursEditor";
import { FormField } from "../components/FormField";
import { PageHeader } from "../components/PageHeader";
import { usePharmacySelection, useServices } from "../components/ServicesProvider";
import { useToast } from "../components/Toast";
import {
  demoProfile,
  formatHolidayDate,
  hasErrors,
  PROVINCES,
  TIME_ZONES,
  validateContact,
  validateHours,
  type FieldErrors,
  type Holiday,
  type PharmacyLocation,
  type PharmacyProfile,
} from "../domain/pharmacy";
import { useAsyncData } from "../hooks/useAsyncData";

interface SetupData {
  profile: PharmacyProfile;
  locations: PharmacyLocation[];
}

const PLACEHOLDER_FIELDS = [
  "legalName",
  "operatingName",
  "phone",
  "fax",
  "email",
  "addressLine1",
  "addressLine2",
  "city",
  "postalCode",
  "regulatoryId",
  "pharmacistInCharge",
] as const satisfies readonly (keyof PharmacyProfile)[];

const FIELD_PLACEHOLDERS: Record<(typeof PLACEHOLDER_FIELDS)[number], string> = {
  legalName: "FraserCare Pharmacy Inc.",
  operatingName: "FraserCare Pharmacy",
  phone: "604-555-0100",
  fax: "604-555-0101",
  email: "pharmacy@example.com",
  addressLine1: "1000 Granville Street",
  addressLine2: "Suite 200",
  city: "Vancouver",
  postalCode: "V6Z 1L2",
  regulatoryId: "BCP123456",
  pharmacistInCharge: "Dr. Michael Carter",
};

function cloneData(data: SetupData): SetupData {
  return JSON.parse(JSON.stringify(data)) as SetupData;
}

function showExamplesAsPlaceholders(profile: PharmacyProfile): PharmacyProfile {
  const demo = demoProfile();
  const next = { ...profile };
  for (const field of PLACEHOLDER_FIELDS) {
    if (next[field] === demo[field]) next[field] = "";
  }
  return next;
}

function placeHoliday(data: SetupData, holiday: Holiday): SetupData {
  return {
    ...data,
    locations: data.locations.map((location) => {
      const rest = location.holidays.filter((item) => item.id !== holiday.id);
      if (location.id !== holiday.locationId) return { ...location, holidays: rest };
      return {
        ...location,
        holidays: [...rest, holiday].sort((left, right) => left.date.localeCompare(right.date)),
      };
    }),
  };
}

function removeHoliday(data: SetupData, holiday: Holiday): SetupData {
  return {
    ...data,
    locations: data.locations.map((location) => ({
      ...location,
      holidays: location.holidays.filter((item) => item.id !== holiday.id),
    })),
  };
}

export function PharmacySetupPage() {
  const { pharmacy, mode } = useServices();
  const { locationId, revision } = usePharmacySelection();
  const { pushToast } = useToast();
  const loaded = useAsyncData(`pharmacy-setup|${revision}|${locationId}`, true, async (): Promise<SetupData> => {
    const [profile, locations] = await Promise.all([pharmacy.getProfile(), pharmacy.listLocations()]);
    return { profile, locations };
  });
  const [draft, setDraft] = useState<SetupData | null>(null);
  const [saved, setSaved] = useState<SetupData | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hoursError, setHoursError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [holidayDraft, setHolidayDraft] = useState<Holiday | null>(null);

  if (loaded.data && !draft) {
    const next = cloneData(loaded.data);
    next.profile = showExamplesAsPlaceholders(next.profile);
    setDraft(next);
    setSaved(cloneData(next));
  }

  const dirty = draft && saved ? JSON.stringify(draft) !== JSON.stringify(saved) : false;
  useEffect(() => {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!dirty) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty]);

  const selected = draft?.locations.find((location) => location.id === locationId) ?? draft?.locations[0];

  function updateProfile(patch: Partial<PharmacyProfile>) {
    setDraft((current) => (current ? { ...current, profile: { ...current.profile, ...patch } } : current));
  }

  function updateSelected(patch: Partial<PharmacyLocation>) {
    if (!selected) return;
    setDraft((current) =>
      current
        ? {
            ...current,
            locations: current.locations.map((location) =>
              location.id === selected.id ? { ...location, ...patch } : location,
            ),
          }
        : current,
    );
  }

  async function save() {
    if (!draft || !selected) return;
    const nextErrors = validateContact(draft.profile);
    const nextHoursError = validateHours(selected.hours);
    setErrors(nextErrors);
    setHoursError(nextHoursError);
    if (hasErrors(nextErrors) || nextHoursError) return;
    setSaving(true);
    try {
      const profile = await pharmacy.saveProfile(draft.profile);
      const location = await pharmacy.saveLocation(selected);
      const locations = draft.locations.map((item) => (item.id === location.id ? location : item));
      const next = { profile, locations };
      setDraft(cloneData(next));
      setSaved(cloneData(next));
      pushToast({
        tone: "success",
        text:
          mode === "local"
            ? "Pharmacy setup saved in this browser. It was not written to PostgreSQL."
            : "Pharmacy setup saved.",
      });
    } catch (reason) {
      pushToast({ tone: "error", text: messageFromUnknown(reason) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        crumbsFirst
        title="Pharmacy Setup"
        subtitle="Manage your pharmacy's legal, contact and regulatory information."
        icon={<Store size={18} />}
        crumbs={[{ label: "Settings", to: "/settings/pharmacy" }, { label: "Pharmacy Setup" }]}
      />
      {loaded.loading && !draft ? <p role="status">Loading pharmacy setup…</p> : null}
      {loaded.error ? <p className="fc-field-error">{loaded.error}</p> : null}
      {draft && selected ? (
        <div className="fc-setup-grid">
          <form
            className="fc-card fc-card-pad fc-setup-form"
            onSubmit={(event) => {
              event.preventDefault();
              void save();
            }}
          >
            <section>
              <h2 className="fc-setup-heading">
                <Info size={16} /> General Information
              </h2>
              <div className="fc-form-grid cols-2">
                <FormField id="legal-name" label="Legal Name" required error={errors.legalName}>
                  <input
                    id="legal-name"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.legalName}
                    value={draft.profile.legalName}
                    onChange={(event) => updateProfile({ legalName: event.target.value })}
                  />
                </FormField>
                <FormField id="operating-name" label="Operating Name" required error={errors.operatingName}>
                  <input
                    id="operating-name"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.operatingName}
                    value={draft.profile.operatingName}
                    onChange={(event) => updateProfile({ operatingName: event.target.value })}
                  />
                </FormField>
              </div>
              <div className="fc-form-grid cols-3">
                <IconField id="phone" label="Phone Number" icon={<Phone size={16} />} error={errors.phone}>
                  <input
                    id="phone"
                    placeholder={FIELD_PLACEHOLDERS.phone}
                    value={draft.profile.phone}
                    onChange={(event) => updateProfile({ phone: event.target.value })}
                  />
                </IconField>
                <IconField id="fax" label="Fax Number" icon={<Printer size={16} />} error={errors.fax}>
                  <input
                    id="fax"
                    placeholder={FIELD_PLACEHOLDERS.fax}
                    value={draft.profile.fax}
                    onChange={(event) => updateProfile({ fax: event.target.value })}
                  />
                </IconField>
                <IconField id="email" label="Email Address" icon={<Mail size={16} />} error={errors.email}>
                  <input
                    id="email"
                    type="email"
                    placeholder={FIELD_PLACEHOLDERS.email}
                    value={draft.profile.email}
                    onChange={(event) => updateProfile({ email: event.target.value })}
                  />
                </IconField>
              </div>
            </section>
            <section>
              <h2 className="fc-setup-heading">
                <MapPin size={16} /> Address Information
              </h2>
              <div className="fc-form-grid cols-2">
                <FormField id="address-1" label="Address Line 1" required error={errors.addressLine1}>
                  <input
                    id="address-1"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.addressLine1}
                    value={draft.profile.addressLine1}
                    onChange={(event) => updateProfile({ addressLine1: event.target.value })}
                  />
                </FormField>
                <FormField id="address-2" label="Address Line 2">
                  <input
                    id="address-2"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.addressLine2}
                    value={draft.profile.addressLine2}
                    onChange={(event) => updateProfile({ addressLine2: event.target.value })}
                  />
                </FormField>
              </div>
              <div className="fc-form-grid cols-3">
                <FormField id="city" label="City" required error={errors.city}>
                  <input
                    id="city"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.city}
                    value={draft.profile.city}
                    onChange={(event) => updateProfile({ city: event.target.value })}
                  />
                </FormField>
                <FormField id="province" label="Province" required error={errors.province}>
                  <select
                    id="province"
                    className="fc-select"
                    value={draft.profile.province}
                    onChange={(event) => updateProfile({ province: event.target.value })}
                  >
                    <option value="">Select province</option>
                    {PROVINCES.map(([code, name]) => (
                      <option key={code} value={code}>
                        {name} ({code})
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField id="postal" label="Postal Code" required error={errors.postalCode}>
                  <input
                    id="postal"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.postalCode}
                    value={draft.profile.postalCode}
                    onChange={(event) => updateProfile({ postalCode: event.target.value })}
                  />
                </FormField>
              </div>
            </section>
            <section>
              <h2 className="fc-setup-heading">
                <Shield size={16} /> Regulatory & Operational Details
              </h2>
              <div className="fc-form-grid cols-2">
                <FormField id="regulatory" label="Regulatory ID (College No.)" required error={errors.regulatoryId}>
                  <input
                    id="regulatory"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.regulatoryId}
                    value={draft.profile.regulatoryId}
                    onChange={(event) => updateProfile({ regulatoryId: event.target.value })}
                  />
                </FormField>
                <FormField id="pharmacist" label="Pharmacist-in-Charge" required error={errors.pharmacistInCharge}>
                  <input
                    id="pharmacist"
                    className="fc-input"
                    placeholder={FIELD_PLACEHOLDERS.pharmacistInCharge}
                    value={draft.profile.pharmacistInCharge}
                    onChange={(event) => updateProfile({ pharmacistInCharge: event.target.value })}
                  />
                </FormField>
                <FormField id="regulatory-province" label="Province" required>
                  <select
                    id="regulatory-province"
                    className="fc-select"
                    value={draft.profile.province}
                    onChange={(event) => updateProfile({ province: event.target.value })}
                  >
                    {PROVINCES.map(([code, name]) => (
                      <option key={code} value={code}>
                        {name} ({code})
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField id="timezone" label="Time Zone" required error={errors.timeZone}>
                  <select
                    id="timezone"
                    className="fc-select"
                    value={draft.profile.timeZone}
                    onChange={(event) => updateProfile({ timeZone: event.target.value })}
                  >
                    {TIME_ZONES.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
            </section>
            <div className="fc-card-foot">
              <Button
                variant="secondary"
                onClick={() => {
                  if (!saved) return;
                  setDraft(cloneData(saved));
                  setErrors({});
                  setHoursError(null);
                }}
                disabled={saving}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </form>
          <div className="fc-setup-side">
            <section className="fc-card fc-card-pad">
              <div className="fc-side-card-head">
                <Clock3 size={18} />
                <div>
                  <h2>Operating Hours</h2>
                  <p>Set the weekly operating hours for this pharmacy.</p>
                </div>
              </div>
              <HoursEditor hours={selected.hours} error={hoursError} onChange={(hours) => updateSelected({ hours })} />
            </section>
            <section className="fc-card fc-card-pad">
              <div className="fc-side-card-head">
                <CalendarDays size={18} />
                <div>
                  <h2>Holidays</h2>
                  <p>Manage special holidays when the pharmacy will be closed.</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    setHolidayDraft({ id: "", locationId: selected.id, name: "", date: "", closed: true })
                  }
                >
                  + Add Holiday
                </Button>
              </div>
              {selected.holidays.length === 0 ? (
                <p className="fc-field-hint">No holidays for this location yet.</p>
              ) : (
                <div className="fc-table-wrap">
                <table className="fc-table fc-table-compact">
                  <thead>
                    <tr>
                      <th scope="col">Holiday Name</th>
                      <th scope="col">Date</th>
                      <th scope="col">Status</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selected.holidays.map((holiday) => (
                      <tr key={holiday.id}>
                        <td>{holiday.name}</td>
                        <td>{formatHolidayDate(holiday.date)}</td>
                        <td>
                          <span className={holiday.closed ? "fc-pill is-closed" : "fc-pill is-open"}>
                            {holiday.closed ? "Closed" : "Open"}
                          </span>
                        </td>
                        <td className="fc-row-actions">
                          <button type="button" className="fc-text-link" onClick={() => setHolidayDraft(holiday)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="fc-text-link"
                            onClick={() => {
                              if (!window.confirm(`Remove ${holiday.name} from this location?`)) return;
                              void pharmacy
                                .deleteHoliday(holiday.locationId, holiday.id)
                                .then(() => {
                                  setDraft((current) => (current ? removeHoliday(current, holiday) : current));
                                  setSaved((current) => (current ? removeHoliday(current, holiday) : current));
                                  pushToast({
                                    tone: "success",
                                    text: mode === "local" ? "Holiday removed in this browser." : "Holiday removed.",
                                  });
                                })
                                .catch((reason: unknown) => {
                                  pushToast({ tone: "error", text: messageFromUnknown(reason) });
                                });
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )}
            </section>
          </div>
        </div>
      ) : null}
      <HolidayDialog
        holiday={holidayDraft}
        locations={draft?.locations ?? []}
        onClose={() => setHolidayDraft(null)}
        onSave={(holiday) => {
          void pharmacy
            .saveHoliday(holiday)
            .then((savedHoliday) => {
              setHolidayDraft(null);
              setDraft((current) => (current ? placeHoliday(current, savedHoliday) : current));
              setSaved((current) => (current ? placeHoliday(current, savedHoliday) : current));
              pushToast({
                tone: "success",
                text: mode === "local" ? "Holiday saved in this browser." : "Holiday saved.",
              });
            })
            .catch((reason: unknown) => {
              pushToast({ tone: "error", text: messageFromUnknown(reason) });
            });
        }}
      />
    </>
  );
}

function IconField({
  id,
  label,
  icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: ReactNode;
  error?: string;
  children: ReactNode;
}) {
  return (
    <FormField id={id} label={label} error={error}>
      <div className="fc-input-icon">
        {icon}
        {children}
      </div>
    </FormField>
  );
}
