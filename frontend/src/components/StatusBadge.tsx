import { statusLabel, type PrescriptionStatus } from "../domain/status";

const tone: Record<PrescriptionStatus, string> = {
  Pending: "pending",
  InProgress: "inprogress",
  Completed: "completed",
};

export function StatusBadge({ status }: { status: PrescriptionStatus }) {
  return (
    <span className={`fc-badge fc-badge-${tone[status]}`}>
      <i aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}
