import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { messageFromUnknown } from "../api/errors";
import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { HolidayDialog } from "../components/HolidayDialog";
import { HoursEditor } from "../components/HoursEditor";
import { PageHeader } from "../components/PageHeader";
import { useServices } from "../components/ServicesProvider";
import { useToast } from "../components/Toast";
import {
  defaultHours,
  formatHolidayDate,
  hasErrors,
  PHARMACY_ID,
  PROVINCES,
  TIME_ZONES,
  validateContact,
  validateHours,
  type FieldErrors,
  type Holiday,
  type LocationStatus,
  type PharmacyLocation,
  type PharmacyProfile,
} from "../domain/pharmacy";
import { useAsyncData } from "../hooks/useAsyncData";

const TABS = ["details", "hours", "holidays"] as const;
type LocationTab = (typeof TABS)[number];

function tabLabel(tab: LocationTab): string {
  switch (tab) {
    case "details":
      return "Location Details";
    case "hours":
      return "Operating Hours";
    case "holidays":
      return "Holidays";
    default: {
      const neverTab: never = tab;
      return neverTab;
    }
  }
}

function blankLocation(pharmacyId: string): PharmacyLocation {
  return {
    id: "",
    pharmacyId,
    name: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    province: "",
    postalCode: "",
    phone: "",
    fax: "",
    email: "",
    regulatoryId: "",
    pharmacistInCharge: "",
    timeZone: "America/Vancouver",
    status: "Active",
    hours: defaultHours(),
    holidays: [],
  };
}

function cloneLocation(location: PharmacyLocation): PharmacyLocation {
  return JSON.parse(JSON.stringify(location)) as PharmacyLocation;
}

export function LocationFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const viewing = Boolean(id) && params.get("view") === "1";
  const navigate = useNavigate();
  const { pharmacy, mode } = useServices();
  const { pushToast } = useToast();
  const loaded = useAsyncData(id ? `location|${id}` : "location|new", true, async () => {
    const profile = await pharmacy.getProfile();
    const location = id ? await pharmacy.getLocation(id) : blankLocation(profile.id || PHARMACY_ID);
    return { profile, location };
  });
  const requestKey = id ?? "new";
  const [trackedKey, setTrackedKey] = useState(requestKey);
  const [draft, setDraft] = useState<PharmacyLocation | null>(null);
  const [saved, setSaved] = useState<PharmacyLocation | null>(null);
  const [profile, setProfile] = useState<PharmacyProfile | null>(null);
  const [tab, setTab] = useState<LocationTab>("details");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [hoursError, setHoursError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [holidayDraft, setHolidayDraft] = useState<Holiday | null>(null);

  if (requestKey !== trackedKey) {
    setTrackedKey(requestKey);
    setDraft(null);
    setSaved(null);
    setProfile(null);
    setTab("details");
    setErrors({});
    setHoursError(null);
    setHolidayDraft(null);
  }

  if (loaded.data && !draft && requestKey === trackedKey) {
    setProfile(loaded.data.profile);
    setDraft(cloneLocation(loaded.data.location));
    setSaved(cloneLocation(loaded.data.location));
  }

  const dirty = draft && saved ? JSON.stringify(draft) !== JSON.stringify(saved) : false;
  useEffect(() => {
    const onLeave = (event: BeforeUnloadEvent) => {
      if (!dirty || viewing) return;
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onLeave);
    return () => window.removeEventListener("beforeunload", onLeave);
  }, [dirty, viewing]);

  function update(patch: Partial<PharmacyLocation>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }

  function detailsValid(location: PharmacyLocation): boolean {
    const next = validateContact({
      locationName: location.name,
      phone: location.phone,
      fax: location.fax,
      email: location.email,
      addressLine1: location.addressLine1,
      city: location.city,
      province: location.province,
      postalCode: location.postalCode,
      regulatoryId: location.regulatoryId,
      pharmacistInCharge: location.pharmacistInCharge,
      timeZone: location.timeZone,
    });
    setErrors(next);
    return !hasErrors(next);
  }

  function hoursValid(location: PharmacyLocation): boolean {
    const next = validateHours(location.hours);
    setHoursError(next);
    return !next;
  }

  function goTo(next: LocationTab) {
    if (!draft || viewing || TABS.indexOf(next) <= TABS.indexOf(tab)) {
      setTab(next);
      return;
    }
    if (tab === "details" && !detailsValid(draft)) return;
    if ((tab === "hours" || next === "holidays") && !hoursValid(draft)) return;
    setTab(next);
  }

  async function save() {
    if (!draft || viewing) return;
    const detailsOk = detailsValid(draft);
    const hoursOk = hoursValid(draft);
    if (!detailsOk) {
      setTab("details");
      return;
    }
    if (!hoursOk) {
      setTab("hours");
      return;
    }
    setSaving(true);
    try {
      const payload: PharmacyLocation = {
        ...draft,
        pharmacyId: profile?.id || draft.pharmacyId || PHARMACY_ID,
        name: draft.name.trim(),
      };
      const stored = payload.id
        ? await pharmacy.saveLocation(payload)
        : await pharmacy.createLocation({
            pharmacyId: payload.pharmacyId,
            name: payload.name,
            addressLine1: payload.addressLine1,
            addressLine2: payload.addressLine2,
            city: payload.city,
            province: payload.province,
            postalCode: payload.postalCode,
            phone: payload.phone,
            fax: payload.fax,
            email: payload.email,
            regulatoryId: payload.regulatoryId,
            pharmacistInCharge: payload.pharmacistInCharge,
            timeZone: payload.timeZone,
            status: payload.status,
            hours: payload.hours,
            holidays: payload.holidays,
          });
      pushToast({
        tone: "success",
        text:
          mode === "local"
            ? `${stored.name} saved in this browser. It was not written to PostgreSQL.`
            : `${stored.name} saved.`,
      });
      navigate("/settings/locations");
    } catch (reason) {
      pushToast({ tone: "error", text: messageFromUnknown(reason) });
    } finally {
      setSaving(false);
    }
  }

  const title = viewing ? "View Location" : id ? "Edit Location" : "Add Location";

  return (
    <>
      <PageHeader
        crumbsFirst
        title={title}
        subtitle="Each location keeps its own address, hours, and holidays."
        crumbs={[
          { label: "Settings", to: "/settings/pharmacy" },
          { label: "Location Management", to: "/settings/locations" },
          { label: title },
        ]}
        actions={
          viewing && id ? (
            <Button to={`/settings/locations/${id}`}>Edit</Button>
          ) : null
        }
      />
      {loaded.loading && !draft ? <p role="status">Loading location…</p> : null}
      {loaded.error ? <p className="fc-field-error">{loaded.error}</p> : null}
      {draft ? (
        <form
          className="fc-card fc-card-pad fc-setup-form"
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <div className="fc-tabs" role="tablist" aria-label="Location sections">
            {TABS.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                className={tab === item ? "is-active" : ""}
                onClick={() => goTo(item)}
              >
                {tabLabel(item)}
              </button>
            ))}
          </div>
          {tab === "details" ? (
            <LocationDetails
              draft={draft}
              pharmacyName={profile?.operatingName ?? "FraserCare Pharmacy"}
              errors={errors}
              disabled={viewing}
              onChange={update}
            />
          ) : null}
          {tab === "hours" ? (
            <HoursEditor
              hours={draft.hours}
              error={hoursError}
              disabled={viewing}
              onChange={(hours) => update({ hours })}
            />
          ) : null}
          {tab === "holidays" ? (
            <LocationHolidays
              location={draft}
              disabled={viewing}
              onAdd={() =>
                setHolidayDraft({
                  id: "",
                  locationId: draft.id || "draft",
                  name: "",
                  date: "",
                  closed: true,
                })
              }
              onEdit={setHolidayDraft}
              onDelete={(holiday) => {
                if (!window.confirm(`Remove ${holiday.name} from this location?`)) return;
                update({ holidays: draft.holidays.filter((item) => item.id !== holiday.id) });
              }}
            />
          ) : null}
          <div className="fc-card-foot">
            <Button
              variant="secondary"
              onClick={() => {
                if (dirty && !viewing && !window.confirm("Discard unsaved location changes?")) return;
                navigate("/settings/locations");
              }}
            >
              Cancel
            </Button>
            {tab !== "details" ? (
              <Button variant="secondary" onClick={() => goTo(TABS[TABS.indexOf(tab) - 1] ?? "details")}>
                Back
              </Button>
            ) : null}
            {tab !== "holidays" ? (
              <Button type="button" onClick={() => goTo(TABS[TABS.indexOf(tab) + 1] ?? "holidays")}>
                Next
              </Button>
            ) : null}
            {!viewing && (tab === "holidays" || Boolean(draft.id)) ? (
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save Location"}
              </Button>
            ) : null}
          </div>
        </form>
      ) : null}
      <HolidayDialog
        holiday={viewing ? null : holidayDraft}
        locations={draft ? [{ ...draft, id: draft.id || "draft", name: draft.name || "This location" }] : []}
        onClose={() => setHolidayDraft(null)}
        onSave={(holiday) => {
          if (!draft) return;
          const next: Holiday = {
            ...holiday,
            id: holiday.id || `hol-${crypto.randomUUID()}`,
            locationId: draft.id,
          };
          const rest = draft.holidays.filter((item) => item.id !== next.id);
          update({ holidays: [...rest, next].sort((left, right) => left.date.localeCompare(right.date)) });
          setHolidayDraft(null);
        }}
      />
    </>
  );
}

function LocationDetails({
  draft,
  pharmacyName,
  errors,
  disabled,
  onChange,
}: {
  draft: PharmacyLocation;
  pharmacyName: string;
  errors: FieldErrors;
  disabled: boolean;
  onChange: (patch: Partial<PharmacyLocation>) => void;
}) {
  return (
    <div className="fc-form-grid cols-2">
      <FormField id="location-name" label="Location Name" required error={errors.locationName}>
        <input
          id="location-name"
          className="fc-input"
          value={draft.name}
          disabled={disabled}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </FormField>
      <FormField id="associated-pharmacy" label="Associated Pharmacy" required>
        <input id="associated-pharmacy" className="fc-input" value={pharmacyName} disabled />
      </FormField>
      <FormField id="location-address-1" label="Address Line 1" required error={errors.addressLine1}>
        <input
          id="location-address-1"
          className="fc-input"
          value={draft.addressLine1}
          disabled={disabled}
          onChange={(event) => onChange({ addressLine1: event.target.value })}
        />
      </FormField>
      <FormField id="location-address-2" label="Address Line 2">
        <input
          id="location-address-2"
          className="fc-input"
          value={draft.addressLine2}
          disabled={disabled}
          onChange={(event) => onChange({ addressLine2: event.target.value })}
        />
      </FormField>
      <FormField id="location-city" label="City" required error={errors.city}>
        <input
          id="location-city"
          className="fc-input"
          value={draft.city}
          disabled={disabled}
          onChange={(event) => onChange({ city: event.target.value })}
        />
      </FormField>
      <FormField id="location-province" label="Province" required error={errors.province}>
        <select
          id="location-province"
          className="fc-select"
          value={draft.province}
          disabled={disabled}
          onChange={(event) => onChange({ province: event.target.value })}
        >
          <option value="">Select province</option>
          {PROVINCES.map(([code, name]) => (
            <option key={code} value={code}>
              {name} ({code})
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="location-postal" label="Postal Code" required error={errors.postalCode}>
        <input
          id="location-postal"
          className="fc-input"
          value={draft.postalCode}
          disabled={disabled}
          onChange={(event) => onChange({ postalCode: event.target.value })}
        />
      </FormField>
      <FormField id="location-phone" label="Phone Number" error={errors.phone}>
        <input
          id="location-phone"
          className="fc-input"
          value={draft.phone}
          disabled={disabled}
          onChange={(event) => onChange({ phone: event.target.value })}
        />
      </FormField>
      <FormField id="location-fax" label="Fax Number" error={errors.fax}>
        <input
          id="location-fax"
          className="fc-input"
          value={draft.fax}
          disabled={disabled}
          onChange={(event) => onChange({ fax: event.target.value })}
        />
      </FormField>
      <FormField id="location-email" label="Email Address" error={errors.email}>
        <input
          id="location-email"
          className="fc-input"
          type="email"
          value={draft.email}
          disabled={disabled}
          onChange={(event) => onChange({ email: event.target.value })}
        />
      </FormField>
      <FormField id="location-regulatory" label="Regulatory ID (College No.)" required error={errors.regulatoryId}>
        <input
          id="location-regulatory"
          className="fc-input"
          value={draft.regulatoryId}
          disabled={disabled}
          onChange={(event) => onChange({ regulatoryId: event.target.value })}
        />
      </FormField>
      <FormField id="location-pharmacist" label="Pharmacist-in-Charge" required error={errors.pharmacistInCharge}>
        <input
          id="location-pharmacist"
          className="fc-input"
          value={draft.pharmacistInCharge}
          disabled={disabled}
          onChange={(event) => onChange({ pharmacistInCharge: event.target.value })}
        />
      </FormField>
      <FormField id="location-timezone" label="Time Zone" required error={errors.timeZone}>
        <select
          id="location-timezone"
          className="fc-select"
          value={draft.timeZone}
          disabled={disabled}
          onChange={(event) => onChange({ timeZone: event.target.value })}
        >
          {TIME_ZONES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </FormField>
      <FormField id="location-status" label="Status">
        <select
          id="location-status"
          className="fc-select"
          value={draft.status}
          disabled={disabled}
          onChange={(event) => onChange({ status: event.target.value as LocationStatus })}
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </FormField>
    </div>
  );
}

function LocationHolidays({
  location,
  disabled,
  onAdd,
  onEdit,
  onDelete,
}: {
  location: PharmacyLocation;
  disabled: boolean;
  onAdd: () => void;
  onEdit: (holiday: Holiday) => void;
  onDelete: (holiday: Holiday) => void;
}) {
  return (
    <section>
      <div className="fc-side-card-head">
        <div>
          <h2>Holidays</h2>
          <p>Closures saved with this location. Sample dates are demo data, not required closures.</p>
        </div>
        {disabled ? null : (
          <Button type="button" size="sm" onClick={onAdd}>
            + Add Holiday
          </Button>
        )}
      </div>
      {location.holidays.length === 0 ? (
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
            {location.holidays.map((holiday) => (
              <tr key={holiday.id}>
                <td>{holiday.name}</td>
                <td>{formatHolidayDate(holiday.date)}</td>
                <td>
                  <span className={holiday.closed ? "fc-pill is-closed" : "fc-pill is-open"}>
                    {holiday.closed ? "Closed" : "Open"}
                  </span>
                </td>
                <td className="fc-row-actions">
                  {disabled ? (
                    "—"
                  ) : (
                    <>
                      <button type="button" className="fc-text-link" onClick={() => onEdit(holiday)}>
                        Edit
                      </button>
                      <button type="button" className="fc-text-link" onClick={() => onDelete(holiday)}>
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </section>
  );
}
