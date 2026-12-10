import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Clock, LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import StatusBadge from "../../components/common/StatusBadge";
import { useAuth } from "../../context/AuthContext";

export default function PendingApproval() {
  const { user, isApproved, refreshUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(false);

  const displayUser = user || location.state?.registeredUser || null;

  useEffect(() => {
    if (user?.role === "ADMIN") {
      navigate("/admin/dashboard", { replace: true });
    } else if (isApproved) {
      navigate("/client/dashboard", { replace: true });
    }
  }, [user, isApproved, navigate]);

  const handleCheckStatus = async () => {
    setChecking(true);
    try {
      const latest = await refreshUser();
      if (latest && (latest.account_status === "APPROVED" || latest.account_status === "ACTIVE")) {
        navigate("/client/dashboard", { replace: true });
      }
    } finally {
      setChecking(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="container section page-enter" style={{ maxWidth: 680 }}>
      <div className="glass-card" style={{ padding: 40, textAlign: "center", boxShadow: "var(--shadow-card), var(--shadow-glow)" }}>
        <div
          className="feature-icon-box"
          style={{
            width: 68,
            height: 68,
            margin: "0 auto 20px",
            borderRadius: 18,
            color: "var(--warning)",
            background: "rgba(245, 158, 11, 0.14)",
            borderColor: "rgba(245, 158, 11, 0.35)",
          }}
        >
          <Clock size={32} />
        </div>

        <StatusBadge status={displayUser?.account_status || "PENDING"} />

        <h1 style={{ fontSize: "2rem", margin: "18px 0 12px" }}>Account Pending Administrator Approval</h1>
        <p style={{ marginBottom: 24 }}>
          Thank you for registering with <strong>BIT-BREAK</strong>. Our administrative team is reviewing your
          organization profile. Full client portal features (projects, milestones, and appointment booking) will
          unlock automatically once approved.
        </p>

        {displayUser && (
          <div
            style={{
              textAlign: "left",
              padding: 20,
              borderRadius: 14,
              background: "rgba(8, 9, 20, 0.62)",
              border: "1px solid var(--border-color)",
              marginBottom: 26,
              display: "grid",
              gap: 8,
              fontSize: "0.92rem",
            }}
          >
            <div><strong>Account Holder:</strong> {displayUser.full_name}</div>
            <div><strong>Email:</strong> {displayUser.email}</div>
            {displayUser.company_name && <div><strong>Company:</strong> {displayUser.company_name}</div>}
          </div>
        )}

        <div className="alert alert-warning" style={{ textAlign: "left", marginBottom: 26 }}>
          <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Restricted Access Mode: Pending accounts cannot view portal projects or submit appointment bookings until
            verified by an administrator.
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12 }}>
          {user ? (
            <>
              <button type="button" className="btn btn-primary" onClick={handleCheckStatus} disabled={checking}>
                <RefreshCw size={16} />
                {checking ? "Checking Status..." : "Refresh Approval Status"}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleLogout}>
                <LogOut size={16} />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">Sign In to Check Status</Link>
              <Link to="/" className="btn btn-secondary">Back to Home</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
