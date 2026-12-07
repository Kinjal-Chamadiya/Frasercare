import { useEffect, useRef, useState } from "react";
import type { Holiday, PharmacyLocation } from "../domain/pharmacy";
import { Button } from "./Button";

export function HolidayDialog({
  holiday,
  locations,
  onClose,
  onSave,
}: {
  holiday: Holiday | null;
  locations: PharmacyLocation[];
  onClose: () => void;
  onSave: (holiday: Holiday) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const draftKey = holiday ? `${holiday.id}|${holiday.locationId}|${holiday.date}|${holiday.name}` : "";
  const [trackedKey, setTrackedKey] = useState(draftKey);
  const [name, setName] = useState(holiday?.name ?? "");
  const [date, setDate] = useState(holiday?.date ?? "");
  const [locationId, setLocationId] = useState(holiday?.locationId ?? locations[0]?.id ?? "");
  const [closed, setClosed] = useState(holiday?.closed ?? true);
  const [error, setError] = useState<string | null>(null);
  if (draftKey !== trackedKey) {
    setTrackedKey(draftKey);
    setName(holiday?.name ?? "");
    setDate(holiday?.date ?? "");
    setLocationId(holiday?.locationId ?? locations[0]?.id ?? "");
    setClosed(holiday?.closed ?? true);
    setError(null);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (holiday && !dialog.open) dialog.showModal();
    if (!holiday && dialog.open) dialog.close();
  }, [holiday]);

  return (
    <dialog
      className="fc-dialog"
      ref={dialogRef}
      aria-labelledby="holiday-title"
      onClose={() => {
        if (holiday) onClose();
      }}
    >
      <h2 id="holiday-title">{holiday?.id ? "Edit holiday" : "Add holiday"}</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!holiday) return;
          if (!name.trim() || !date || !locationId) {
            setError("Enter the holiday name, date, and location.");
            return;
          }
          onSave({ ...holiday, name: name.trim(), date, locationId, closed });
        }}
      >
        <div className="fc-field">
          <label htmlFor="holiday-name">Holiday name</label>
          <input id="holiday-name" className="fc-input" value={name} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="fc-field">
          <label htmlFor="holiday-date">Holiday date</label>
          <input id="holiday-date" className="fc-input" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <div className="fc-field">
          <label htmlFor="holiday-location">Location</label>
          <select
            id="holiday-location"
            className="fc-select"
            value={locationId}
            onChange={(event) => setLocationId(event.target.value)}
          >
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name}
              </option>
            ))}
          </select>
        </div>
        <div className="fc-field">
          <label htmlFor="holiday-status">Status</label>
          <select
            id="holiday-status"
            className="fc-select"
            value={closed ? "closed" : "open"}
            onChange={(event) => setClosed(event.target.value === "closed")}
          >
            <option value="closed">Closed</option>
            <option value="open">Open</option>
          </select>
        </div>
        {error ? (
          <p className="fc-field-error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="fc-actions">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Holiday</Button>
        </div>
      </form>
    </dialog>
  );
}
