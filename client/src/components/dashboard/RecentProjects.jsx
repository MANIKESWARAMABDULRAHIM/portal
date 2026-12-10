import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge";
import ProjectProgressBar from "../projects/ProjectProgressBar";

export default function RecentProjects({ projects = [], basePath = "/admin/projects" }) {
  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ fontSize: "1.08rem" }}>Recent Projects</h3>
        <Link to={basePath} style={{ fontSize: "0.84rem", color: "var(--cyan)", fontWeight: 600 }}>
          View All
        </Link>
      </div>

      {projects.length === 0 ? (
        <p style={{ fontSize: "0.88rem" }}>No projects available.</p>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {projects.map((p) => (
            <Link
              key={p.id}
              to={`${basePath}/${p.id}`}
              style={{
                padding: "14px 16px",
                borderRadius: 12,
                background: "rgba(8, 9, 20, 0.58)",
                border: "1px solid var(--border-color)",
                display: "grid",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, flexWrap: "wrap" }}>
                <div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.74rem", color: "var(--cyan)" }}>
                    {p.project_code}
                    {p.created_at ? ` • ${String(p.created_at).slice(0, 10)}` : ""}
                  </span>
                  <div style={{ fontWeight: 600, fontSize: "0.95rem", color: "var(--text-primary)" }}>{p.title}</div>
                  {(p.client_name || p.company_name) && (
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {p.company_name ? `${p.company_name}` : ""}
                      {p.client_name ? ` (${p.client_name})` : ""}
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {p.priority && <StatusBadge status={p.priority} />}
                  <StatusBadge status={p.status} />
                </div>
              </div>
              <ProjectProgressBar percentage={p.progress_percentage} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
