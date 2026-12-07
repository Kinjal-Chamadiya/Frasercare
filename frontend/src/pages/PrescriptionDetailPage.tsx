import { Check } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { messageFromUnknown } from "../api/errors";
import { Button } from "../components/Button";
import { DataTable, type DataColumn } from "../components/DataTable";
import { EmptyState, ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader, type Crumb } from "../components/PageHeader";
import { useServices } from "../components/ServicesProvider";
import { StatusBadge } from "../components/StatusBadge";
import { useToast } from "../components/Toast";
import { RxMark } from "../components/illustrations";
import { formatDateTime } from "../domain/format";
import { auditActionLabel, nextStatus, statusIndex, statusLabel, type PrescriptionStatus } from "../domain/status";
import type { AuditEvent, Prescription } from "../domain/types";
import { useAsyncData } from "../hooks/useAsyncData";

const STEPS: PrescriptionStatus[] = ["Pending", "InProgress", "Completed"];

interface DetailData {
  prescription: Prescription;
  events: AuditEvent[];
}

export function PrescriptionDetailPage() {
  const { id = "" } = useParams();
  const { api, mode } = useServices();
  const { pushToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const detail = useAsyncData(id, Boolean(id), async (): Promise<DetailData> => {
    const [prescription, audit] = await Promise.all([
      api.get(id),
      api.listAudit({ prescriptionId: id, page: 1, pageSize: 20 }),
    ]);
    return { prescription, events: audit.items };
  });
  const [override, setOverride] = useState<{ id: string; data: DetailData } | null>(null);
  const data = override?.id === id ? override.data : detail.data;

  async function advance(status: PrescriptionStatus) {
    setSaving(true);
    setActionError(null);
    try {
      const updated = await api.updateStatus(id, status);
      const audit = await api.listAudit({ prescriptionId: id, page: 1, pageSize: 20 });
      setOverride({ id, data: { prescription: updated, events: audit.items } });
      pushToast({
        tone: "success",
        text:
          mode === "local"
            ? `Status updated to ${statusLabel(updated.status)}. Demo audit event saved in this browser.`
            : `Status updated to ${statusLabel(updated.status)}. Audit event recorded.`,
      });
    } catch (reason) {
      const message = messageFromUnknown(reason);
      setActionError(message);
      pushToast({ tone: "error", text: message });
    } finally {
      setSaving(false);
    }
  }

  const crumbs: Crumb[] = [
    { label: "Dashboard", to: "/" },
    { label: "Prescriptions", to: "/prescriptions" },
    { label: id || "Prescription" },
  ];
  const upcoming = data ? nextStatus(data.prescription.status) : null;
  const currentIndex = data ? statusIndex(data.prescription.status) : 0;
  const columns: DataColumn<AuditEvent>[] = [
    { key: "when", header: "When", render: (row) => formatDateTime(row.occurredAt) },
    { key: "actor", header: "Actor", render: (row) => row.actor },
    { key: "action", header: "Action", render: (row) => auditActionLabel(row.action) },
    {
      key: "change",
      header: "Change",
      render: (row) => `${statusLabel(row.fromStatus)} → ${statusLabel(row.toStatus)}`,
    },
  ];

  return (
    <>
      <PageHeader title={id ? `Prescription ${id}` : "Prescription"} icon={<RxMark />} crumbs={crumbs} />
      {detail.loading && !data ? <LoadingState label="Loading prescription…" /> : null}
      {!detail.loading && detail.error && !data ? <ErrorState message={detail.error} onRetry={detail.reload} /> : null}
      {data ? (
        <div className="fc-stack">
          <section className="fc-card fc-card-pad">
            <dl className="fc-dl">
              <div>
                <dt>Prescription ID</dt>
                <dd>{data.prescription.id}</dd>
              </div>
              <div>
                <dt>Current status</dt>
                <dd>
                  <StatusBadge status={data.prescription.status} />
                </dd>
              </div>
              <div>
                <dt>Patient</dt>
                <dd>{data.prescription.patientName}</dd>
              </div>
              <div>
                <dt>Drug</dt>
                <dd>{data.prescription.drugName}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{data.prescription.locationName || "Not assigned"}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDateTime(data.prescription.createdAt)}</dd>
              </div>
            </dl>
            <ol className="fc-stepper" aria-label="Prescription status">
              {STEPS.map((step, index) => {
                const state = index < currentIndex ? "is-done" : index === currentIndex ? "is-current" : "";
                return (
                  <li key={step} className={`fc-step ${state}`} aria-current={index === currentIndex ? "step" : undefined}>
                    <span className="fc-step-dot">{index < currentIndex ? <Check size={16} /> : index + 1}</span>
                    <span>{statusLabel(step)}</span>
                  </li>
                );
              })}
            </ol>
            <div className="fc-detail-actions">
              {upcoming ? (
                <Button disabled={saving} onClick={() => void advance(upcoming)}>
                  {saving ? "Updating status…" : `Move to ${statusLabel(upcoming)}`}
                </Button>
              ) : (
                <p>This prescription is completed.</p>
              )}
              <p>
                {mode === "local"
                  ? "Status changes in demo mode are stored in this browser, with a local audit event."
                  : "A successful status change asks the API to record an audit event."}
              </p>
            </div>
            {actionError ? (
              <p className="fc-field-error" role="alert">
                {actionError}
              </p>
            ) : null}
          </section>
          <section className="fc-card">
            <div className="fc-card-head">
              <h2>Audit events</h2>
              <Link to="/audit-logs">All audit logs</Link>
            </div>
            {data.events.length === 0 ? (
              <EmptyState message="No audit events for this prescription yet." />
            ) : (
              <DataTable columns={columns} rows={data.events} getRowKey={(row) => row.id} caption="Audit events for this prescription" />
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
