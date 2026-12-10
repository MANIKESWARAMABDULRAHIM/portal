import { Calendar, CheckCircle2, Trash2 } from "lucide-react";
import StatusBadge from "../common/StatusBadge";

export default function MilestoneList({
  milestones = [],
  editable = false,
  onToggleStatus,
  onDelete,
}) {
  if (milestones.length === 0) {
    return <p style={{ fontSize: "0.9rem", padding: "12px 0" }}>No milestones defined for this project yet.</p>;
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {milestones.map((m) => (
        <div
          key={m.id}
          style={{
            padding: 16,
            borderRadius: 12,
            background: "rgba(8, 9, 20, 0.62)",
            border: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 14,
            flexWrap: "wrap",
          }}
        >
          <div style={{ flex: 1, minWidth: 220 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6, flexWrap: "wrap" }}>
              <CheckCircle2
                size={17}
                color={m.status === "COMPLETED" ? "#22c55e" : m.status === "IN_PROGRESS" ? "#22d3ee" : "#767a98"}
              />
              <strong style={{ fontSize: "0.97rem", color: "var(--text-primary)" }}>{m.title}</strong>
              <StatusBadge status={m.status} />
            </div>
            {m.description && <p style={{ fontSize: "0.87rem", marginBottom: 8 }}>{m.description}</p>}
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: "0.8rem", color: "var(--text-muted)" }}>
              {m.due_date && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <Calendar size={13} />
                  Due: {m.due_date}
                </span>
              )}
              {m.completed_at && <span>Completed: {String(m.completed_at).slice(0, 10)}</span>}
            </div>
          </div>

          {editable && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <select
                className="form-control"
                style={{ width: "auto", padding: "6px 10px", fontSize: "0.82rem" }}
                value={m.status}
                onChange={(e) => onToggleStatus?.(m.id, e.target.value)}
                aria-label={`Change status for ${m.title}`}
              >
                <option value="PENDING">PENDING</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete?.(m.id)}
                aria-label={`Delete milestone ${m.title}`}
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
