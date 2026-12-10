import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Eye, Plus, RotateCcw, Trash2 } from "lucide-react";
import projectService from "../../services/projectService";
import clientService from "../../services/clientService";
import { extractApiError } from "../../services/api";
import Loader from "../common/Loader";
import Modal from "../common/Modal";
import Pagination from "../common/Pagination";
import SearchBar from "../common/SearchBar";
import StatusBadge from "../common/StatusBadge";
import ProjectProgressBar from "./ProjectProgressBar";

const EMPTY_PROJECT = {
  title: "",
  client_id: "",
  description: "",
  requirements: "",
  start_date: "",
  expected_completion_date: "",
  budget: "35000",
  priority: "MEDIUM",
  status: "PENDING",
  progress_percentage: 0,
};

export default function ProjectsTableView({
  title = "Manage Projects",
  subtitle = "Create, assign, and track all client software projects.",
  fixedStatus = "",
}) {
  const [searchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState(fixedStatus);
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PROJECT);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        projectService.listProjects({
          search,
          status: fixedStatus || statusFilter,
          priority: priorityFilter,
          page,
          limit: 10,
        }),
        clientService.listClients({ limit: 100 }),
      ]);
      setProjects(pRes.items);
      setPagination(pRes.pagination);
      setClients(cRes.items);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Failed to load projects."));
    } finally {
      setLoading(false);
    }
  }, [search, fixedStatus, statusFilter, priorityFilter, page]);

  useEffect(() => {
    let active = true;
    Promise.all([
      projectService.listProjects({
        search,
        status: fixedStatus || statusFilter,
        priority: priorityFilter,
        page,
        limit: 10,
      }),
      clientService.listClients({ limit: 100 }),
    ])
      .then(([pRes, cRes]) => {
        if (!active) return;
        setProjects(pRes.items);
        setPagination(pRes.pagination);
        setClients(cRes.items);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Failed to load projects."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, fixedStatus, statusFilter, priorityFilter, page]);

  const handleOpenCreate = () => {
    setForm({
      ...EMPTY_PROJECT,
      client_id: clients[0]?.client_id ? String(clients[0].client_id) : "",
    });
    setCreateOpen(true);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await projectService.createProject({
        ...form,
        client_id: Number(form.client_id),
        budget: Number(form.budget) || 0,
        progress_percentage: Number(form.progress_percentage) || 0,
      });
      setCreateOpen(false);
      setForm(EMPTY_PROJECT);
      setFeedback("Project created and saved to MySQL.");
      await loadData();
    } catch (err) {
      setError(extractApiError(err, "Unable to create project."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (projectId, nextStatus) => {
    setError("");
    try {
      await projectService.updateProjectStatus(projectId, nextStatus);
      setFeedback(`Updated project status to ${nextStatus}.`);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, "Failed to update project status."));
    }
  };

  const handleDelete = async (projectId, titleText) => {
    setError("");
    try {
      await projectService.deleteProject(projectId);
      setFeedback(`Deleted project "${titleText}".`);
      await loadData();
    } catch (err) {
      setError(extractApiError(err, "Failed to delete project."));
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">{title}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenCreate} disabled={clients.length === 0}>
          <Plus size={17} />
          New Project
        </button>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="glass-card" style={{ padding: 22 }}>
        <div className="filter-toolbar">
          <SearchBar
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Search by project title, client, or code (BB-PRJ-...)..."
            ariaLabel="Search projects"
          />

          <div className="filter-group">
            {!fixedStatus && (
              <select
                className="form-control"
                style={{ width: "auto" }}
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by project status"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="ONGOING">Ongoing</option>
                <option value="COMPLETED">Completed</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            )}

            <select
              className="form-control"
              style={{ width: "auto" }}
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by priority"
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>

            {(search || (!fixedStatus && statusFilter) || priorityFilter) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearch("");
                  if (!fixedStatus) setStatusFilter("");
                  setPriorityFilter("");
                  setPage(1);
                }}
              >
                <RotateCcw size={14} />
                Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <Loader message="Loading projects..." />
        ) : projects.length === 0 ? (
          <p style={{ textAlign: "center", padding: "32px 12px" }}>No matching projects found.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Project Title</th>
                  <th>Client</th>
                  <th>Priority</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontFamily: "var(--font-mono)", color: "var(--cyan)" }}>{p.project_code}</td>
                    <td>
                      <Link to={`/admin/projects/${p.id}`} style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {p.title}
                      </Link>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        Due {p.expected_completion_date || "TBD"}
                      </div>
                    </td>
                    <td>
                      <div style={{ color: "var(--text-primary)" }}>{p.company_name}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{p.client_name}</div>
                    </td>
                    <td><StatusBadge status={p.priority} /></td>
                    <td style={{ minWidth: 150 }}>
                      <ProjectProgressBar percentage={p.progress_percentage} />
                    </td>
                    <td>
                      <select
                        className="form-control"
                        style={{ width: "auto", padding: "6px 10px", fontSize: "0.82rem" }}
                        value={p.status}
                        onChange={(e) => handleStatusChange(p.id, e.target.value)}
                        aria-label={`Update status for ${p.title}`}
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="ONGOING">ONGOING</option>
                        <option value="COMPLETED">COMPLETED</option>
                        <option value="ON_HOLD">ON_HOLD</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <Link to={`/admin/projects/${p.id}`} className="icon-btn" title="Project Details" style={{ width: 32, height: 32 }}>
                          <Eye size={15} />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Delete Project"
                          style={{ width: 32, height: 32, color: "var(--danger)" }}
                          onClick={() => handleDelete(p.id, p.title)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(next) => setPage(next)}
        />
      </div>

      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create New Client Project" maxWidth={620}>
        <form onSubmit={handleCreateProject} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Project Title *</label>
            <input
              className="form-control"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Autonomous Data Lakehouse"
              required
            />
          </div>

          <div className="cards-grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Client *</label>
              <select
                className="form-control"
                value={form.client_id}
                onChange={(e) => setForm((p) => ({ ...p, client_id: e.target.value }))}
                required
              >
                {clients.map((c) => (
                  <option key={c.client_id} value={c.client_id}>
                    {c.company_name} ({c.full_name})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-control"
                value={form.priority}
                onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>
          </div>

          <div className="cards-grid-3" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={form.start_date}
                onChange={(e) => setForm((p) => ({ ...p, start_date: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Expected Completion</label>
              <input
                type="date"
                className="form-control"
                value={form.expected_completion_date}
                onChange={(e) => setForm((p) => ({ ...p, expected_completion_date: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Budget (USD)</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.budget}
                onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              style={{ minHeight: 75 }}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Technical Requirements</label>
            <textarea
              className="form-control"
              style={{ minHeight: 75 }}
              value={form.requirements}
              onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
