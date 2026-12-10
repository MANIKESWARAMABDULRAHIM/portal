const VARIANT_MAP = {
  APPROVED: "badge-success",
  ACTIVE: "badge-success",
  COMPLETED: "badge-success",
  LOW: "badge-info",
  ONGOING: "badge-info",
  IN_PROGRESS: "badge-info",
  ONLINE: "badge-info",
  PENDING: "badge-warning",
  ON_HOLD: "badge-warning",
  MEDIUM: "badge-warning",
  RESCHEDULED: "badge-purple",
  IN_PERSON: "badge-purple",
  HIGH: "badge-warning",
  URGENT: "badge-danger",
  REJECTED: "badge-danger",
  CANCELLED: "badge-danger",
  SUSPENDED: "badge-danger",
};

export default function StatusBadge({ status }) {
  const normalized = String(status || "PENDING").toUpperCase();
  const variant = VARIANT_MAP[normalized] || "badge-purple";
  const label = normalized.replaceAll("_", " ");

  return (
    <span className={`status-badge ${variant}`}>
      <span className="dot" />
      {label}
    </span>
  );
}
