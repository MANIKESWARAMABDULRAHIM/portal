import { Activity } from "lucide-react";

export default function ActivityFeed({ items = [], title = "Recent Activity" }) {
  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 16 }}>
        <Activity size={18} color="#22d3ee" />
        <h3 style={{ fontSize: "1.08rem" }}>{title}</h3>
      </div>
      {items.length === 0 ? (
        <p style={{ fontSize: "0.88rem" }}>No recent activity recorded.</p>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {items.map((item) => (
            <div
              key={item.id}
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "rgba(8, 9, 20, 0.58)",
                border: "1px solid var(--border-color)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 4 }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--secondary-purple)" }}>
                  {item.action}
                </span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  {String(item.created_at).slice(0, 10)}
                </span>
              </div>
              <div style={{ fontSize: "0.88rem", color: "var(--text-primary)" }}>{item.description}</div>
              {item.actor && (
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 3 }}>
                  By {item.actor}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
