import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  Clock,
  FolderKanban,
  PlayCircle,
  UserCog,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import dashboardService from "../../services/dashboardService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import StatCard from "../../components/dashboard/StatCard";
import { ClientPortfolioBarChart } from "../../components/dashboard/ProjectChart";
import RecentProjects from "../../components/dashboard/RecentProjects";

export default function ClientDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    dashboardService
      .getClientOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load your dashboard."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <Loader message="Loading your BIT-BREAK workspace..." />;
  }

  if (!data) {
    return <div className="alert alert-error">{error || "Dashboard unavailable."}</div>;
  }

  const { stats } = data;

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">
            Welcome back, <span className="gradient-text">{user?.full_name || "Client"}</span>
          </h1>
          <p>{user?.company_name || "Your Organization"} • Track project milestones and consultations.</p>
        </div>
        <Link to="/client/book-appointment" className="btn btn-primary btn-sm">
          <CalendarPlus size={15} />
          Book Consultation
        </Link>
      </div>

      {/* 3D Workspace Telemetry Banner */}
      <div className="glass-card dashboard-hero-strip">
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="status-badge badge-purple">CLIENT WORKSPACE</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
              LIVE DELIVERY SYNC
            </span>
          </div>
          <h2 style={{ fontSize: "1.24rem" }}>
            Your Digital Initiatives in <span className="gradient-text">Real-Time 3D Telemetry</span>
          </h2>
          <p style={{ fontSize: "0.88rem" }}>
            Monitor milestone velocity, review architecture deliverables, and schedule consultations with BIT-BREAK leads.
          </p>
        </div>
        <div className="visual-showcase-frame" style={{ height: 122 }}>
          <img
            src="/images/services-ai-mesh.jpg"
            alt="BIT-BREAK Client Cloud Delivery Mesh"
            className="visual-showcase-img"
          />
          <div className="hero-core-scan" />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stat-grid">
        <StatCard label="Total Projects" value={stats.totalProjects} icon={FolderKanban} accentColor="#8b5cf6" />
        <StatCard label="Pending Projects" value={stats.pendingProjects} icon={Clock} accentColor="#f59e0b" />
        <StatCard label="Ongoing Projects" value={stats.ongoingProjects} icon={PlayCircle} accentColor="#22d3ee" />
        <StatCard label="Completed Projects" value={stats.completedProjects} icon={CheckCircle2} accentColor="#22c55e" />
      </div>

      <ClientPortfolioBarChart projects={data.projects} />

      <div className="cards-grid-2">
        <div className="glass-card" style={{ padding: 24, display: "grid", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "1.08rem" }}>Organization Profile</h3>
            <StatusBadge status={user?.account_status || "APPROVED"} />
          </div>
          <div style={{ display: "grid", gap: 7, fontSize: "0.9rem" }}>
            <div><strong>Account Holder:</strong> {user?.full_name}</div>
            <div><strong>Company:</strong> {user?.company_name || "—"}</div>
            <div><strong>Email:</strong> {user?.email}</div>
            <div><strong>Phone:</strong> {user?.phone || "—"}</div>
          </div>
          <div style={{ paddingTop: 6 }}>
            <Link to="/client/profile" className="btn btn-secondary btn-sm">
              <UserCog size={15} />
              Manage Profile & Security
            </Link>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Bell size={18} color="#22d3ee" />
              <h3 style={{ fontSize: "1.08rem" }}>Recent Notifications ({stats.unreadNotifications} unread)</h3>
            </div>
            <Link to="/client/notifications" style={{ fontSize: "0.84rem", color: "var(--cyan)", fontWeight: 600 }}>
              View All
            </Link>
          </div>
          {data.notifications.length === 0 ? (
            <p style={{ fontSize: "0.88rem" }}>No notifications.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {data.notifications.map((n) => (
                <div
                  key={n.id}
                  style={{
                    padding: "11px 13px",
                    borderRadius: 10,
                    background: n.is_read ? "rgba(8, 9, 20, 0.45)" : "rgba(139, 92, 246, 0.12)",
                    border: "1px solid var(--border-color)",
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: "0.88rem", color: "var(--text-primary)" }}>{n.title}</div>
                  <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="cards-grid-2">
        <RecentProjects projects={data.projects} basePath="/client/projects" />

        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CalendarClock size={18} color="#a78bfa" />
              <h3 style={{ fontSize: "1.08rem" }}>Upcoming Meetings ({stats.upcomingMeetings})</h3>
            </div>
            <Link to="/client/appointments" style={{ fontSize: "0.84rem", color: "var(--cyan)", fontWeight: 600 }}>
              All Bookings
            </Link>
          </div>
          {data.appointments.length === 0 ? (
            <p style={{ fontSize: "0.88rem" }}>No consultations booked yet.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {data.appointments.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: "rgba(8, 9, 20, 0.58)",
                    border: "1px solid var(--border-color)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.9rem", color: "var(--text-primary)" }}>
                      {a.project_title || "BIT-BREAK Consultation"}
                    </div>
                    <div style={{ fontSize: "0.8rem", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
                      {a.appointment_date} • {a.start_time.slice(0, 5)} ({a.meeting_type})
                    </div>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
