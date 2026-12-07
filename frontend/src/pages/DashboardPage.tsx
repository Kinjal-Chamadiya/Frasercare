import { CheckCircle2, ClipboardPlus, Clock3, Pill } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { DataTable, type DataColumn } from "../components/DataTable";
import { EmptyState, ErrorState, LoadingState } from "../components/AsyncState";
import { PageHeader } from "../components/PageHeader";
import { useServices } from "../components/ServicesProvider";
import { StatusBadge } from "../components/StatusBadge";
import { formatDate } from "../domain/format";
import type { Prescription } from "../domain/types";
import { useAsyncData } from "../hooks/useAsyncData";

interface DashboardData {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  recent: Prescription[];
}

export function DashboardPage() {
  const { api } = useServices();
  const dashboard = useAsyncData("dashboard", true, async (): Promise<DashboardData> => {
    const [total, pending, inProgress, completed, latest] = await Promise.all([
      api.list({ page: 1, pageSize: 1 }),
      api.list({ page: 1, pageSize: 1, status: "Pending" }),
      api.list({ page: 1, pageSize: 1, status: "InProgress" }),
      api.list({ page: 1, pageSize: 1, status: "Completed" }),
      api.list({ page: 1, pageSize: 5 }),
    ]);
    return {
      total: total.total,
      pending: pending.total,
      inProgress: inProgress.total,
      completed: completed.total,
      recent: latest.items,
    };
  });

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
        <Link to={`/prescriptions/${row.id}`} className="fc-text-link">
          View
        </Link>
      ),
    },
  ];

  const data = dashboard.data;

  return (
    <>
      <PageHeader title="Dashboard" />
      {dashboard.loading ? <LoadingState label="Loading dashboard…" /> : null}
      {dashboard.error ? <ErrorState message={dashboard.error} onRetry={dashboard.reload} /> : null}
      {data ? (
        <>
          <section className="fc-stats" aria-label="Prescription totals">
            <Link className="fc-card fc-stat" to="/prescriptions">
              <span className="fc-stat-icon">
                <Pill size={18} />
              </span>
              <span>
                <strong>{data.total}</strong>
                <span>Total Prescriptions</span>
              </span>
            </Link>
            <Link className="fc-card fc-stat" to="/prescriptions?status=Pending">
              <span className="fc-stat-icon is-pending">
                <Clock3 size={18} />
              </span>
              <span>
                <strong>{data.pending}</strong>
                <span>Pending Prescriptions</span>
              </span>
            </Link>
            <Link className="fc-card fc-stat" to="/prescriptions?status=InProgress">
              <span className="fc-stat-icon is-progress">
                <ClipboardPlus size={18} />
              </span>
              <span>
                <strong>{data.inProgress}</strong>
                <span>In Progress Prescriptions</span>
              </span>
            </Link>
            <Link className="fc-card fc-stat" to="/prescriptions?status=Completed">
              <span className="fc-stat-icon is-done">
                <CheckCircle2 size={18} />
              </span>
              <span>
                <strong>{data.completed}</strong>
                <span>Completed Prescriptions</span>
              </span>
            </Link>
          </section>
          <section className="fc-dash-grid">
            <div className="fc-card fc-quick">
              <h2>Quick Actions</h2>
              <Button to="/prescriptions/new">New prescription</Button>
              <Button variant="secondary" to="/prescriptions?status=Pending">
                Review pending
              </Button>
            </div>
            <div className="fc-card">
              <div className="fc-card-head">
                <h2>Recent Prescriptions</h2>
                <Link to="/prescriptions">View all</Link>
              </div>
              {data.recent.length === 0 ? (
                <EmptyState message="No prescriptions yet. Create a placeholder to start the workflow." />
              ) : (
                <DataTable columns={columns} rows={data.recent} getRowKey={(row) => row.id} caption="Recent prescriptions" />
              )}
            </div>
          </section>
        </>
      ) : null}
    </>
  );
}
