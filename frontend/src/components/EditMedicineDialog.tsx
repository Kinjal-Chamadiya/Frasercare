import { useEffect, useRef, useState } from "react";
import { DEMO_MEDICINES } from "../data/demoCatalog";
import { messageFromUnknown } from "../api/errors";
import { useAsyncData } from "../hooks/useAsyncData";
import { Button } from "./Button";
import { useServices } from "./ServicesProvider";
import { useToast } from "./Toast";

interface EditMedicineDialogProps {
  prescriptionId: string | null;
  onClose: () => void;
  onSaved: () => void;
}

export function EditMedicineDialog({ prescriptionId, onClose, onSaved }: EditMedicineDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { api } = useServices();
  const { pushToast } = useToast();
  const detail = useAsyncData(prescriptionId ?? "closed", Boolean(prescriptionId), () => {
    if (!prescriptionId) return Promise.reject(new Error("No prescription is selected."));
    return api.get(prescriptionId);
  });
  const [medicine, setMedicine] = useState("");
  const [trackedId, setTrackedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!prescriptionId && trackedId) {
    setTrackedId(null);
    setMedicine("");
    setError(null);
  } else if (detail.data && detail.data.id !== trackedId) {
    setTrackedId(detail.data.id);
    setMedicine(detail.data.drugName);
    setError(null);
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (prescriptionId && !dialog.open) dialog.showModal();
    if (!prescriptionId && dialog.open) dialog.close();
  }, [prescriptionId]);

  const options = detail.data && !DEMO_MEDICINES.includes(detail.data.drugName as (typeof DEMO_MEDICINES)[number])
    ? [detail.data.drugName, ...DEMO_MEDICINES]
    : [...DEMO_MEDICINES];

  async function save() {
    if (!prescriptionId) return;
    if (!medicine.trim()) {
      setError("Choose a medicine.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const updated = await api.updateMedicine(prescriptionId, medicine);
      pushToast({ tone: "success", text: `${updated.id} medicine updated to ${updated.drugName}.` });
      onSaved();
      onClose();
    } catch (reason) {
      setError(messageFromUnknown(reason));
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      className="fc-dialog"
      ref={dialogRef}
      aria-labelledby="edit-medicine-title"
      onClose={() => {
        if (prescriptionId) onClose();
      }}
    >
      <h2 id="edit-medicine-title">Edit medicine</h2>
      {detail.loading ? <p role="status">Loading prescription…</p> : null}
      {detail.error ? <p className="fc-field-error">{detail.error}</p> : null}
      {detail.data ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <p>
            {detail.data.id} · {detail.data.patientName}
          </p>
          <div className="fc-field">
            <div className="fc-field-label-row">
              <label htmlFor="edit-medicine">
                Medicine <span className="fc-req">*</span>
              </label>
            </div>
            <select
              id="edit-medicine"
              className="fc-select"
              value={medicine}
              onChange={(event) => setMedicine(event.target.value)}
            >
              <option value="">Select a medicine</option>
              {options.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          {error ? (
            <p className="fc-field-error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="fc-actions">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
            <Button variant="secondary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}
    </dialog>
  );
}
