import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../components/Button";
import { DataTable, type DataColumn } from "../components/DataTable";
import { EditMedicineDialog } from "../components/EditMedicineDialog";
import { EmptyState, ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader } from "../components/PageHeader";
import { Pager } from "../components/Pager";
import { SearchField } from "../components/SearchField";
import { usePharmacySelection, useServices } from "../components/ServicesProvider";
import { StatusBadge } from "../components/StatusBadge";
import { formatDate } from "../domain/format";
import { isPrescriptionStatus, type PrescriptionStatus } from "../domain/status";
import type { Prescription } from "../domain/types";
import { useAsyncData } from "../hooks/useAsyncData";

const PAGE_SIZE = 8;

export function PrescriptionListPage() {
  const { api } = useServices();
  const { locationId } = usePharmacySelection();
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const statusParam = params.get("status") ?? "";
  const status: PrescriptionStatus | "" = isPrescriptionStatus(statusParam) ? statusParam : "";
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const page = Math.max(1, Number(params.get("page") ?? "1") || 1);
  const [draft, setDraft] = useState(search);
  const [trackedSearch, setTrackedSearch] = useState(search);
  const [editingId, setEditingId] = useState<string | null>(null);
  if (search !== trackedSearch) {
    setTrackedSearch(search);
    setDraft(search);
  }
  const dateError = from && to && from > to ? "The start date must be on or before the end date." : null;

  useEffect(() => {
    if (draft === search) return;
    const handle = window.setTimeout(() => {
      setParams((current) => {
        const next = new URLSearchParams(current);
        if (draft) next.set("search", draft);
        else next.delete("search");
        next.delete("page");
        return next;
      });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [draft, search, setParams]);

  const result = useAsyncData(
    `${search}|${status}|${from}|${to}|${page}|${locationId}`,
    !dateError,
    () => api.list({ search, status, from, to, page, pageSize: PAGE_SIZE, locationId }),
  );

  function update(next: Record<string, string | null>, resetPage = true) {
    setParams((current) => {
      const updated = new URLSearchParams(current);
      for (const [key, value] of Object.entries(next)) {
        if (!value) updated.delete(key);
        else updated.set(key, value);
      }
      if (resetPage) updated.delete("page");
      return updated;
    });
  }

  const columns: DataColumn<Prescription>[] = [
    { key: "id", header: "Prescription ID", render: (row) => row.id },
    { key: "patient", header: "Patient Name", render: (row) => row.patientName },
    { key: "drug", header: "Drug Name", render: (row) => row.drugName },
    { key: "location", header: "Location", render: (row) => row.locationName || "Not assigned" },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    { key: "date", header: "Created Date", render: (row) => formatDate(row.createdAt) },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="fc-row-actions">
          <Link to={`/prescriptions/${row.id}`} className="fc-text-link">
            View
          </Link>
          <button type="button" className="fc-text-link" onClick={() => setEditingId(row.id)}>
            Edit
          </button>
        </div>
      ),
    },
  ];
  const rows = result.data?.items ?? [];

  return (
    <>
      <PageHeader
        title="Prescriptions"
        crumbs={[{ label: "Dashboard", to: "/" }, { label: "Prescriptions" }]}
        actions={
          <Button to="/prescriptions/new" icon={<Plus size={16} />}>
            New Prescription
          </Button>
        }
      />
      <section className="fc-card">
        <div className="fc-toolbar">
          <SearchField id="prescription-search" label="Search prescriptions" value={draft} onChange={setDraft} />
          <label className="fc-filter">
            Status
            <select className="fc-select" value={status} onChange={(event) => update({ status: event.target.value || null })}>
              <option value="">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="InProgress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </label>
          <label className="fc-filter">
            From
            <input className="fc-input" type="date" value={from} onChange={(event) => update({ from: event.target.value || null })} />
          </label>
          <label className="fc-filter">
            To
            <input className="fc-input" type="date" value={to} onChange={(event) => update({ to: event.target.value || null })} />
          </label>
        </div>
        {dateError ? <p className="fc-inline-error">{dateError}</p> : null}
        {result.loading ? <LoadingState label="Loading prescriptions…" /> : null}
        {result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : null}
        {!result.loading && !result.error && !dateError && rows.length === 0 ? (
          <EmptyState message="No prescriptions match these filters." />
        ) : null}
        {!result.loading && !result.error && !dateError && result.data && rows.length > 0 ? (
          <>
            <DataTable columns={columns} rows={rows} getRowKey={(row) => row.id} caption="Prescriptions" />
            <Pager
              page={result.data.page}
              pageSize={result.data.pageSize}
              total={result.data.total}
              onPage={(nextPage) => update({ page: String(nextPage) }, false)}
            />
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
