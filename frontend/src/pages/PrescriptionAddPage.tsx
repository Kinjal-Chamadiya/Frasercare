import { ArrowLeft, ClipboardList, Pill, Plus, RotateCcw, Send, X } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { messageFromUnknown } from "../api/errors";
import { Button } from "../components/Button";
import { FormField } from "../components/FormField";
import { PrescriptionArt, RxMark } from "../components/illustrations";
import { PageHeader } from "../components/PageHeader";
import { usePharmacySelection, useServices } from "../components/ServicesProvider";
import { useToast } from "../components/Toast";
import {
  DEMO_MEDICINES,
  DEMO_PATIENTS,
  DEMO_REFERRALS,
  DEMO_SCHEDULES,
  DEMO_TESTS,
  DEMO_VISIT_NO,
} from "../data/demoCatalog";
import { buildCreatePrescriptionInput } from "../domain/payload";
import { useAsyncData } from "../hooks/useAsyncData";

interface DemoTest {
  id: string;
  value: string;
}

interface DemoDrug {
  id: string;
  value: string;
  schedule: string;
  days: string;
}

const initialTests = (): DemoTest[] => [
  { id: "test-1", value: DEMO_TESTS[0] },
  { id: "test-2", value: "" },
];

const initialExtraDrugs = (): DemoDrug[] => [
  { id: "drug-2", value: "Fluclox 500 mg", schedule: "1+1+1", days: "5" },
];

export function PrescriptionAddPage() {
  const { api, pharmacy, mode } = useServices();
  const { locationId, revision } = usePharmacySelection();
  const locations = useAsyncData(`prescription-locations|${revision}`, true, () => pharmacy.listLocations());
  const selectedLocation = locations.data?.find((location) => location.id === locationId);
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formNoteId = useId();
  const [patientName, setPatientName] = useState<string>(DEMO_PATIENTS[0]);
  const [drugName, setDrugName] = useState<string>(DEMO_MEDICINES[0]);
  const [visitNo, setVisitNo] = useState(DEMO_VISIT_NO);
  const [schedule, setSchedule] = useState<string>(DEMO_SCHEDULES[0]);
  const [days, setDays] = useState("7");
  const [referredTo, setReferredTo] = useState("");
  const [visitingFee, setVisitingFee] = useState("0.00");
  const [symptoms, setSymptoms] = useState("");
  const [advice, setAdvice] = useState("");
  const [tests, setTests] = useState<DemoTest[]>(initialTests);
  const [extraDrugs, setExtraDrugs] = useState<DemoDrug[]>(initialExtraDrugs);
  const [errors, setErrors] = useState<{ patientName?: string; drugName?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setPatientName(DEMO_PATIENTS[0]);
    setDrugName(DEMO_MEDICINES[0]);
    setVisitNo(DEMO_VISIT_NO);
    setSchedule(DEMO_SCHEDULES[0]);
    setDays("7");
    setReferredTo("");
    setVisitingFee("0.00");
    setSymptoms("");
    setAdvice("");
    setTests(initialTests());
    setExtraDrugs(initialExtraDrugs());
    setErrors({});
    setFormError(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = buildCreatePrescriptionInput(patientName, drugName);
    const nextErrors: { patientName?: string; drugName?: string } = {};
    if (!input.patientName) nextErrors.patientName = "Choose a demo patient.";
    if (!input.drugName) nextErrors.drugName = "Choose a medicine.";
    setErrors(nextErrors);
    if (nextErrors.patientName || nextErrors.drugName) return;

    setSaving(true);
    setFormError(null);
    try {
      const available = await pharmacy.listLocations();
      const location = available.find((item) => item.id === pharmacy.selectedLocationId());
      if (!location) {
        throw new Error("Choose a pharmacy location before saving a prescription.");
      }
      const created = await api.create({
        ...input,
        locationId: location.id,
        locationName: location.name,
      });
      pushToast({
        tone: "success",
        text:
          mode === "local"
            ? `${created.id} saved in this browser as Pending.`
            : `${created.id} saved. Status is Pending.`,
      });
      navigate(`/prescriptions/${created.id}`);
    } catch (reason) {
      const message = messageFromUnknown(reason);
      setFormError(message);
      pushToast({ tone: "error", text: message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Prescription Add"
        icon={<RxMark />}
        crumbs={[
          { label: "Dashboard", to: "/" },
          { label: "Prescriptions", to: "/prescriptions" },
          { label: "Add Prescription" },
        ]}
        actions={
          <Button variant="secondary" to="/prescriptions" icon={<ArrowLeft size={16} />}>
            Back
          </Button>
        }
      />
      <form className="fc-card fc-card-pad" onSubmit={(event) => void onSubmit(event)} aria-busy={saving}>
        <div className="fc-rx-grid">
          <FormField id="visit-no" label="Visit No" required>
            <input
              id="visit-no"
              className="fc-input is-demo"
              value={visitNo}
              onChange={(event) => setVisitNo(event.target.value)}
              aria-describedby={formNoteId}
            />
          </FormField>
          <FormField
            id="patient"
            label="Patient"
            required
            error={errors.patientName}
            aside={
              <button type="button" className="fc-text-link" onClick={() => dialogRef.current?.showModal()}>
                New patient? <Plus size={14} /> Add Patient
              </button>
            }
          >
            <select
              id="patient"
              className="fc-select"
              value={patientName}
              aria-invalid={Boolean(errors.patientName)}
              onChange={(event) => setPatientName(event.target.value)}
            >
              <option value="">Select a patient</option>
              {DEMO_PATIENTS.map((patient) => (
                <option key={patient} value={patient}>
                  {patient.replace(/ \(demo\)$/, "")}
                </option>
              ))}
            </select>
          </FormField>

          <section>
            <h2 className="fc-section-title">
              <ClipboardList size={18} /> Diagnosis Test
            </h2>
            <div className="fc-test-labels">
              <span>Test</span>
              <span className="fc-sr">Row action</span>
            </div>
            {tests.map((test, index) => (
              <div className="fc-test-row" key={test.id}>
                <select
                  className="fc-select is-demo"
                  value={test.value}
                  aria-label={`Demo test ${index + 1}`}
                  aria-describedby={formNoteId}
                  onChange={(event) =>
                    setTests((current) =>
                      current.map((item) => (item.id === test.id ? { ...item, value: event.target.value } : item)),
                    )
                  }
                >
                  <option value="">-- Choose Test --</option>
                  {DEMO_TESTS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {index === 0 ? (
                  <button
                    type="button"
                    className="fc-icon-btn is-add"
                    aria-label="Add demo diagnosis row"
                    onClick={() => setTests((current) => [...current, { id: crypto.randomUUID(), value: "" }])}
                  >
                    <Plus size={16} />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="fc-icon-btn is-remove"
                    aria-label={`Remove demo diagnosis row ${index + 1}`}
                    onClick={() => setTests((current) => current.filter((item) => item.id !== test.id))}
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </section>

          <section className="fc-drug-with-art">
            <div>
              <h2 className="fc-section-title">
                <Pill size={18} /> Drug / Medicine
              </h2>
              <div className="fc-drug-labels">
                <span>
                  Medicine <span className="fc-req">*</span>
                </span>
                <span>Schedule</span>
                <span>Days</span>
                <span className="fc-sr">Row action</span>
              </div>
              <div className="fc-drug-row">
                <select
                  id="medicine"
                  className="fc-select"
                  value={drugName}
                  aria-invalid={Boolean(errors.drugName)}
                  aria-label="Medicine"
                  onChange={(event) => setDrugName(event.target.value)}
                >
                  <option value="">Select a medicine</option>
                  {DEMO_MEDICINES.map((medicine) => (
                    <option key={medicine} value={medicine}>
                      {medicine}
                    </option>
                  ))}
                </select>
                <select
                  className="fc-select is-demo"
                  value={schedule}
                  aria-label="Demo schedule"
                  aria-describedby={formNoteId}
                  onChange={(event) => setSchedule(event.target.value)}
                >
                  {DEMO_SCHEDULES.map((schedule) => (
                    <option key={schedule} value={schedule}>
                      {schedule}
                    </option>
                  ))}
                </select>
                <input
                  className="fc-input is-demo"
                  value={days}
                  aria-label="Demo days"
                  aria-describedby={formNoteId}
                  onChange={(event) => setDays(event.target.value)}
                />
                <button
                  type="button"
                  className="fc-icon-btn is-add"
                  aria-label="Add demo medicine row"
                  onClick={() =>
                    setExtraDrugs((current) => [
                      ...current,
                      { id: crypto.randomUUID(), value: "", schedule: "1+1+1", days: "1" },
                    ])
                  }
                >
                  <Plus size={16} />
                </button>
              </div>
              {errors.drugName ? (
                <p className="fc-field-error" role="alert">
                  {errors.drugName}
                </p>
              ) : null}
              {extraDrugs.map((drug, index) => (
                <div className="fc-drug-row" key={drug.id}>
                  <select
                    className="fc-select is-demo"
                    value={drug.value}
                    aria-label={`Demo medicine ${index + 2}`}
                    aria-describedby={formNoteId}
                    onChange={(event) =>
                      setExtraDrugs((current) =>
                        current.map((item) => (item.id === drug.id ? { ...item, value: event.target.value } : item)),
                      )
                    }
                  >
                    <option value="">-- Choose Medicine --</option>
                    {DEMO_MEDICINES.map((medicine) => (
                      <option key={medicine} value={medicine}>
                        {medicine}
                      </option>
                    ))}
                  </select>
                  <select
                    className="fc-select is-demo"
                    value={drug.schedule}
                    aria-label={`Demo schedule ${index + 2}`}
                    onChange={(event) =>
                      setExtraDrugs((current) =>
                        current.map((item) => (item.id === drug.id ? { ...item, schedule: event.target.value } : item)),
                      )
                    }
                  >
                    {DEMO_SCHEDULES.map((schedule) => (
                      <option key={schedule} value={schedule}>
                        {schedule}
                      </option>
                    ))}
                  </select>
                  <input
                    className="fc-input is-demo"
                    value={drug.days}
                    aria-label={`Demo days ${index + 2}`}
                    onChange={(event) =>
                      setExtraDrugs((current) =>
                        current.map((item) => (item.id === drug.id ? { ...item, days: event.target.value } : item)),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="fc-icon-btn is-remove"
                    aria-label={`Remove demo medicine row ${index + 2}`}
                    onClick={() => setExtraDrugs((current) => current.filter((item) => item.id !== drug.id))}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            <PrescriptionArt className="fc-rx-art" />
          </section>

          <FormField id="referred-to" label="Referred To">
            <select
              id="referred-to"
              className="fc-select is-demo"
              value={referredTo}
              aria-describedby={formNoteId}
              onChange={(event) => setReferredTo(event.target.value)}
            >
              <option value="">-- Select Doctor / Department --</option>
              {DEMO_REFERRALS.map((referral) => (
                <option key={referral} value={referral}>
                  {referral}
                </option>
              ))}
            </select>
          </FormField>
          <FormField id="visiting-fee" label="Visiting Fee" required>
            <div className="fc-affix">
              <span aria-hidden="true">$</span>
              <input
                id="visiting-fee"
                value={visitingFee}
                inputMode="decimal"
                aria-label="Visiting fee in CAD, demo only"
                aria-describedby={formNoteId}
                onChange={(event) => setVisitingFee(event.target.value)}
              />
            </div>
          </FormField>
          <FormField id="symptoms" label="Patient's Problems / Symptoms Description">
            <textarea
              id="symptoms"
              className="fc-textarea is-demo"
              value={symptoms}
              placeholder="Enter patient's problems or symptoms..."
              aria-describedby={formNoteId}
              onChange={(event) => setSymptoms(event.target.value)}
            />
          </FormField>
          <FormField id="advice" label="Advice">
            <textarea
              id="advice"
              className="fc-textarea is-demo"
              value={advice}
              placeholder="Enter advice / instructions..."
              aria-describedby={formNoteId}
              onChange={(event) => setAdvice(event.target.value)}
            />
          </FormField>
        </div>
        <p id={formNoteId} className="fc-sr">
          Saved fields: patient, medicine, and {selectedLocation?.name ?? "the selected location"}. Every other
          field is demo-only and is not submitted.
        </p>
        {formError ? (
          <p className="fc-field-error" role="alert">
            {formError}
          </p>
        ) : null}
        <div className="fc-actions">
          <Button type="submit" disabled={saving} icon={<Send size={16} />}>
            {saving ? "Saving…" : "Submit"}
          </Button>
          <Button variant="secondary" onClick={resetForm} disabled={saving} icon={<RotateCcw size={16} />}>
            Clear
          </Button>
        </div>
      </form>
      <dialog className="fc-dialog" ref={dialogRef} aria-labelledby="add-patient-title">
        <h2 id="add-patient-title">Add Patient</h2>
        <p>
          Patient registration is not part of P1-01. Choose one of the fictional patients already in the list. Real
          patient information is not used.
        </p>
        <Button
          variant="secondary"
          onClick={() => dialogRef.current?.close()}
        >
          Close
        </Button>
      </dialog>
    </>
  );
}
