import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Calendar, RotateCcw } from "lucide-react";
import projectService from "../../services/projectService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import SearchBar from "../../components/common/SearchBar";
import StatusBadge from "../../components/common/StatusBadge";
import ProjectProgressBar from "../../components/projects/ProjectProgressBar";

export default function MyProjects() {
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    let active = true;
    projectService
      .listProjects({ search, status: statusFilter })
      .then((res) => {
        if (active) {
          setProjects(res.items);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load your projects."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter]);

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">My Projects</h1>
          <p>Read-only live view of your BIT-BREAK engagements, timelines, and delivery milestones.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="glass-card" style={{ padding: 20 }}>
        <div className="filter-toolbar" style={{ marginBottom: 0 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search your projects by title or code..."
          />
          <div className="filter-group">
            <select
              className="form-control"
              style={{ width: "auto" }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter projects by status"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
            </select>
            {(search || statusFilter) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("");
                }}
              >
                <RotateCcw size={14} />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <Loader message="Loading your projects..." />
      ) : projects.length === 0 ? (
        <div className="glass-card" style={{ padding: 36, textAlign: "center" }}>
          <p>No projects assigned to your organization match the current filters.</p>
        </div>
      ) : (
        <div className="cards-grid-2">
          {projects.map((p) => (
            <div key={p.id} className="glass-card glass-card-hover" style={{ padding: 24, display: "grid", gap: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.76rem", color: "var(--cyan)" }}>
                    {p.project_code}
                  </span>
                  <h2 style={{ fontSize: "1.2rem", marginTop: 3 }}>{p.title}</h2>
                </div>
                <StatusBadge status={p.status} />
              </div>

              <p style={{ fontSize: "0.9rem" }}>{p.description}</p>
              <ProjectProgressBar percentage={p.progress_percentage} />

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 6, borderTop: "1px solid var(--border-color)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.82rem", color: "var(--text-muted)" }}>
                  <Calendar size={14} />
                  {p.start_date || "TBD"} → {p.expected_completion_date || "TBD"}
                </span>
                <Link to={`/client/projects/${p.id}`} className="btn btn-primary btn-sm">
                  Track Milestones
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
