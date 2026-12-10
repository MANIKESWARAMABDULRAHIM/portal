import { Link } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";
import StatusBadge from "./StatusBadge";
import { useAuth } from "../../context/AuthContext";

/**
 * Temporary Phase 5 authenticated landing shell for Admin/Client routes
 * before Phases 6 & 7 build out the full portal dashboards and modules.
 */
export default function PortalPlaceholder({ portalType }) {
  const { user, logout } = useAuth();

  return (
    <div className="container section page-enter" style={{ maxWidth: 820 }}>
      <div className="glass-card" style={{ padding: 36 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShieldCheck size={22} color="#22d3ee" />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem", color: "var(--cyan)" }}>
              {portalType} PORTAL // AUTHENTICATED SESSION
            </span>
          </div>
          <StatusBadge status={user?.account_status} />
        </div>

        <h1 style={{ fontSize: "2rem", marginBottom: 10 }}>
          Welcome, <span className="gradient-text">{user?.full_name}</span>
        </h1>
        <p style={{ marginBottom: 24 }}>
          You are securely signed in as <strong>{user?.role}</strong> ({user?.email}). Full {portalType.toLowerCase()}{" "}
          dashboard modules will be activated in the upcoming portal implementation phases.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link to="/" className="btn btn-secondary">Public Website</Link>
          <button type="button" className="btn btn-danger" onClick={logout}>
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
