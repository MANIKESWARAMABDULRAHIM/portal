import { useCallback, useEffect, useState } from "react";
import { CalendarClock, CheckCircle2, Clock, FolderKanban, RotateCcw, Users, XCircle } from "lucide-react";
import dashboardService from "../../services/dashboardService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import StatCard from "../../components/dashboard/StatCard";
import {
  AppointmentStatusChart,
  ClientGrowthChart,
  MonthlyActivityChart,
  ProjectCompletionChart,
  ProjectStatusChart,
} from "../../components/dashboard/ProjectChart";

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const fetchAnalytics = useCallback(async (fromVal = fromDate, toVal = toDate) => {
    try {
      const params = {};
      if (fromVal) params.from = fromVal;
      if (toVal) params.to = toVal;
      const res = await dashboardService.getAdminOverview(params);
      setData(res);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Unable to load analytics data."));
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    let active = true;
    dashboardService
      .getAdminOverview()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load analytics data."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const applyPresetMonths = async (months) => {
    const end = new Date();
    const start = new Date();
    start.setMonth(start.getMonth() - months);
    const f = start.toISOString().slice(0, 10);
    const t = end.toISOString().slice(0, 10);
    setFromDate(f);
    setToDate(t);
    await fetchAnalytics(f, t);
  };

  const resetFilters = async () => {
    setFromDate("");
    setToDate("");
    await fetchAnalytics("", "");
  };

  if (loading) return <Loader message="Loading BIT-BREAK analytics..." />;
  if (!data) return <div className="alert alert-error">{error || "Analytics unavailable."}</div>;

  const { stats } = data;

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Admin Analytics</h1>
          <p>Real-time MySQL client growth, project delivery velocity, and appointment metrics.</p>
        </div>
        <span className="preview-pill">Live MySQL Aggregation</span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Date Range Filters */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div className="filter-toolbar" style={{ marginBottom: 0 }}>
          <div className="filter-group">
            <div className="form-group">
              <label className="form-label" htmlFor="analytics_from">From Date</label>
              <input
                id="analytics_from"
                type="date"
                className="form-control"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="analytics_to">To Date</label>
              <input
                id="analytics_to"
                type="date"
                className="form-control"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ alignSelf: "flex-end", height: 44 }}
              onClick={() => fetchAnalytics(fromDate, toDate)}
            >
              Apply Range
            </button>
          </div>

          <div className="filter-group">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyPresetMonths(3)}>
              Last 3M
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyPresetMonths(6)}>
              Last 6M
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyPresetMonths(12)}>
              Last 12M
            </button>
            {(fromDate || toDate) && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                <RotateCcw size={14} />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Appointment & Portfolio Summary KPIs */}
      <div className="stat-grid">
        <StatCard label="Total Clients" value={stats.totalClients} delta={`${stats.activeClients} active`} icon={Users} accentColor="#8b5cf6" />
        <StatCard label="Total Projects" value={stats.totalProjects} delta={`${stats.completedProjects} completed`} icon={FolderKanban} accentColor="#3b82f6" />
        <StatCard label="Total Appointments" value={stats.totalAppointments} delta={`${stats.approvedAppointments} approved`} icon={CalendarClock} accentColor="#22d3ee" />
        <StatCard label="Pending Appointments" value={stats.pendingAppointments} delta="Awaiting review" icon={Clock} accentColor="#f59e0b" />
        <StatCard label="Completed Meetings" value={stats.completedAppointments} delta="Held consultations" icon={CheckCircle2} accentColor="#22c55e" />
        <StatCard label="Rejected Appointments" value={stats.rejectedAppointments} delta={`${stats.rescheduledAppointments} rescheduled`} icon={XCircle} accentColor="#ef4444" />
      </div>

      {/* Charts */}
      <div className="cards-grid-2">
        <ClientGrowthChart data={data.monthlySeries} />
        <ProjectStatusChart data={data.statusDistribution} />
      </div>

      <div className="cards-grid-2">
        <MonthlyActivityChart data={data.monthlySeries} />
        <ProjectCompletionChart data={data.monthlySeries} />
      </div>

      <AppointmentStatusChart data={data.appointmentDistribution || []} />
    </div>
  );
}
