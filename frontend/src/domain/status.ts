export const PRESCRIPTION_STATUSES = ["Pending", "InProgress", "Completed"] as const;

export type PrescriptionStatus = (typeof PRESCRIPTION_STATUSES)[number];

export function isPrescriptionStatus(value: string): value is PrescriptionStatus {
  return (PRESCRIPTION_STATUSES as readonly string[]).includes(value);
}

export function statusLabel(status: PrescriptionStatus): string {
  switch (status) {
    case "Pending":
      return "Pending";
    case "InProgress":
      return "In Progress";
    case "Completed":
      return "Completed";
    default: {
      const exhaustive: never = status;
      return exhaustive;
    }
  }
}

export function nextStatus(status: PrescriptionStatus): PrescriptionStatus | null {
  switch (status) {
    case "Pending":
      return "InProgress";
    case "InProgress":
      return "Completed";
    case "Completed":
      return null;
    default: {
      const exhaustive: never = status;
      return exhaustive;
    }
  }
}

export function statusIndex(status: PrescriptionStatus): number {
  switch (status) {
    case "Pending":
      return 0;
    case "InProgress":
      return 1;
    case "Completed":
      return 2;
    default: {
      const exhaustive: never = status;
      return exhaustive;
    }
  }
}

export function auditActionLabel(action: string): string {
  if (action === "PrescriptionStatusChanged") return "Status changed";
  return action;
}
