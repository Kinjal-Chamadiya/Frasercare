import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { DataTable, type DataColumn } from "../components/DataTable";
import { EmptyState, ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader } from "../components/PageHeader";
import { Pager } from "../components/Pager";
import { SearchField } from "../components/SearchField";
import { EditMedicineDialog } from "../components/EditMedicineDialog";
import { useServices } from "../components/ServicesProvider";
import { formatDateTime } from "../domain/format";
import { auditActionLabel, statusLabel } from "../domain/status";
import type { AuditEvent } from "../domain/types";
import { useAsyncData } from "../hooks/useAsyncData";

const PAGE_SIZE = 8;

export function AuditLogsPage() {
  const { api } = useServices();
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = draft.trim();
      setSearch((current) => (current === next ? current : next));
      setPage((current) => (draft.trim() === search ? current : 1));
    }, 300);
    return () => window.clearTimeout(handle);
  }, [draft, search]);

  const result = useAsyncData(`audit|${search}|${page}`, true, () =>
    api.listAudit({ prescriptionId: search || undefined, page, pageSize: PAGE_SIZE }),
  );
  const rows = result.data?.items ?? [];
  const columns: DataColumn<AuditEvent>[] = [
    { key: "when", header: "When", render: (row) => formatDateTime(row.occurredAt) },
    { key: "prescription", header: "Prescription ID", render: (row) => row.prescriptionId },
    { key: "actor", header: "Actor", render: (row) => row.actor },
    { key: "action", header: "Action", render: (row) => auditActionLabel(row.action) },
    {
      key: "change",
      header: "Change",
      render: (row) => `${statusLabel(row.fromStatus)} → ${statusLabel(row.toStatus)}`,
    },
    {
      key: "view",
      header: "Actions",
      render: (row) => (
        <div className="fc-row-actions">
          <Link className="fc-text-link" to={`/prescriptions/${row.prescriptionId}`}>
            View
          </Link>
          <button type="button" className="fc-text-link" onClick={() => setEditingId(row.prescriptionId)}>
            Edit
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Audit Logs" crumbs={[{ label: "Dashboard", to: "/" }, { label: "Audit Logs" }]} />
      <section className="fc-card">
        <div className="fc-toolbar">
          <SearchField
            id="audit-search"
            label="Filter by prescription ID"
            value={draft}
            placeholder="Prescription ID"
            onChange={setDraft}
          />
        </div>
        {result.loading ? <LoadingState label="Loading audit logs…" /> : null}
        {result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : null}
        {!result.loading && !result.error && rows.length === 0 ? (
          <EmptyState message="No audit events yet. A successful status change records one." />
        ) : null}
        {!result.loading && !result.error && result.data && rows.length > 0 ? (
          <>
            <DataTable columns={columns} rows={rows} getRowKey={(row) => row.id} caption="Audit logs" />
            <Pager page={result.data.page} pageSize={result.data.pageSize} total={result.data.total} onPage={setPage} />
          </>
        ) : null}
      </section>
      <EditMedicineDialog
        prescriptionId={editingId}
        onClose={() => setEditingId(null)}
        onSaved={() => result.reload()}
      />
    </>
  );
}
