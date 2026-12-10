import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  PlayCircle,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import dashboardService from "../../services/dashboardService";
import clientService from "../../services/clientService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import StatCard from "../../components/dashboard/StatCard";
import {
  ClientGrowthChart,
  MonthlyActivityChart,
  ProjectCompletionChart,
  ProjectStatusChart,
} from "../../components/dashboard/ProjectChart";
import ActivityFeed from "../../components/dashboard/ActivityFeed";
import RecentProjects from "../../components/dashboard/RecentProjects";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const overview = await dashboardService.getAdminOverview();
      setData(overview);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Unable to load Admin Dashboard analytics."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    dashboardService
      .getAdminOverview()
      .then((overview) => {
        if (active) setData(overview);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load Admin Dashboard analytics."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleQuickApproval = async (clientId, action) => {
    setError("");
    try {
      if (action === "approve") {
        await clientService.approveClient(clientId);
        setBanner("Client account approved.");
      } else {
        await clientService.rejectClient(clientId, "Rejected from Admin Dashboard quick review.");
        setBanner("Client account rejected.");
      }
      await loadDashboard();
    } catch (err) {
      setError(extractApiError(err, "Unable to update client approval."));
    }
  };

  if (loading) {
    return <Loader message="Loading BIT-BREAK command center..." />;
  }

  if (!data) {
    return <div className="alert alert-error">{error || "Dashboard data unavailable."}</div>;
  }

  const { stats } = data;

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p>Unified operational telemetry across clients, projects, and appointments.</p>
        </div>
        <Link to="/admin/analytics" className="btn btn-secondary btn-sm">
          Open Full Analytics
        </Link>
      </div>

      {/* 3D Command Core Telemetry Banner */}
      <div className="glass-card dashboard-hero-strip">
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="status-badge badge-success">
              <span className="dot" />
              CORE ENGINE ONLINE
            </span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
              BIT-BREAK // 3D COMMAND TELEMETRY
            </span>
          </div>
          <h2 style={{ fontSize: "1.28rem" }}>
            Real-Time Enterprise Operations &amp; <span className="gradient-text">Live Portfolio Mesh</span>
          </h2>
          <p style={{ fontSize: "0.88rem" }}>
            {stats.activeClients} active organizations • {stats.ongoingProjects} ongoing deliveries •{" "}
            {stats.upcomingMeetings} upcoming consultations synchronized with MySQL 8.
          </p>
        </div>

        <div className="visual-showcase-frame" style={{ height: 128 }}>
          <img
            src="/images/hero-3d-core.jpg"
            alt="BIT-BREAK 3D Neural Command Core"
            className="visual-showcase-img"
          />
          <div className="hero-core-scan" />
        </div>
      </div>

      {banner && <div className="alert alert-success">{banner}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* KPI Cards */}
      <div className="stat-grid">
        <StatCard label="Total Clients" value={stats.totalClients} delta="Registered organizations" icon={Users} accentColor="#8b5cf6" />
        <StatCard label="Active Clients" value={stats.activeClients} delta="Approved & active" icon={UserCheck} accentColor="#22c55e" />
        <StatCard label="Pending Client Approvals" value={stats.pendingClients} delta="Awaiting review" icon={UserPlus} accentColor="#f59e0b" />
        <StatCard label="Total Projects" value={stats.totalProjects} delta={`${stats.pendingProjects} pending`} icon={FolderKanban} accentColor="#3b82f6" />
        <StatCard label="Ongoing Projects" value={stats.ongoingProjects} delta="In active delivery" icon={PlayCircle} accentColor="#22d3ee" />
        <StatCard label="Completed Projects" value={stats.completedProjects} delta="Delivered" icon={CheckCircle2} accentColor="#22c55e" />
        <StatCard label="Pending Appointments" value={stats.pendingAppointments} delta="Awaiting confirmation" icon={Clock} accentColor="#f59e0b" />
        <StatCard label="Upcoming Meetings" value={stats.upcomingMeetings} delta="Approved / rescheduled" icon={CalendarClock} accentColor="#a78bfa" />
      </div>

      {/* Analytics Charts */}
      <div className="cards-grid-2">
        <ProjectStatusChart data={data.statusDistribution} />
        <MonthlyActivityChart data={data.monthlySeries} />
      </div>

      <div className="cards-grid-2">
        <ClientGrowthChart data={data.monthlySeries} />
        <ProjectCompletionChart data={data.monthlySeries} />
      </div>

      {/* Pending Approvals & Upcoming Appointments */}
      <div className="cards-grid-2">
        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: "1.08rem" }}>Pending Approvals ({data.pendingApprovals.length})</h3>
            <Link to="/admin/clients/pending" style={{ fontSize: "0.84rem", color: "var(--cyan)", fontWeight: 600 }}>
              View Queue
            </Link>
          </div>
          {data.pendingApprovals.length === 0 ? (
            <p style={{ fontSize: "0.88rem" }}>All client registrations have been reviewed.</p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {data.pendingApprovals.map((c) => (
                <div
                  key={c.client_id}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "rgba(8, 9, 20, 0.58)",
                    border: "1px solid var(--border-color)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{c.full_name}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      {c.company_name} • {c.email}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleQuickApproval(c.client_id, "approve")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleQuickApproval(c.client_id, "reject")}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h3 style={{ fontSize: "1.08rem" }}>Upcoming Appointments</h3>
            <Link to="/admin/appointments" style={{ fontSize: "0.84rem", color: "var(--cyan)", fontWeight: 600 }}>
              Open Schedule
            </Link>
          </div>
          {data.upcomingAppointments.length === 0 ? (
            <p style={{ fontSize: "0.88rem" }}>No upcoming appointments scheduled.</p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {data.upcomingAppointments.map((a) => (
                <div
                  key={a.id}
                  style={{
                    padding: 14,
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
                    <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                      {a.company_name} — {a.project_title || "Consultation"}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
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

      {/* Recent Projects & Recent Activities */}
      <div className="cards-grid-2">
        <RecentProjects projects={data.recentProjects} basePath="/admin/projects" />
        <ActivityFeed items={data.activityLogs} title="Recent Activities" />
      </div>

      {/* Recently Registered Clients */}
      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ fontSize: "1.08rem" }}>Recently Registered Clients</h3>
          <Link to="/admin/clients" style={{ fontSize: "0.84rem", color: "var(--cyan)", fontWeight: 600 }}>
            All Clients
          </Link>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Company</th>
                <th>Email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.recentClients.map((c) => (
                <tr key={c.client_id}>
                  <td style={{ color: "var(--text-primary)", fontWeight: 600 }}>{c.full_name}</td>
                  <td>{c.company_name}</td>
                  <td>{c.email}</td>
                  <td><StatusBadge status={c.account_status} /></td>
                  <td>
                    <Link to={`/admin/clients/${c.client_id}`} className="btn btn-secondary btn-sm">
                      View Profile
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
