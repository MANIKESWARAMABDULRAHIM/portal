import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, DollarSign, Edit3, Plus, Save, Users } from "lucide-react";
import projectService from "../../services/projectService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import Modal from "../../components/common/Modal";
import StatusBadge from "../../components/common/StatusBadge";
import ProjectProgressBar from "../../components/projects/ProjectProgressBar";
import MilestoneList from "../../components/projects/MilestoneList";

export default function ProjectDetails() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [progressDraft, setProgressDraft] = useState(0);
  const [statusDraft, setStatusDraft] = useState("PENDING");
  const [priorityDraft, setPriorityDraft] = useState("MEDIUM");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    requirements: "",
    start_date: "",
    expected_completion_date: "",
    budget: "",
  });

  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [milestoneForm, setMilestoneForm] = useState({
    title: "",
    description: "",
    due_date: "",
    status: "PENDING",
  });

  const hydrateState = (item) => {
    if (!item) return;
    setProject(item);
    setProgressDraft(item.progress_percentage);
    setStatusDraft(item.status);
    setPriorityDraft(item.priority);
  };

  const reloadProject = useCallback(async () => {
    const item = await projectService.getProjectById(id);
    hydrateState(item);
  }, [id]);

  useEffect(() => {
    let active = true;
    projectService
      .getProjectById(id)
      .then((item) => {
        if (active) hydrateState(item);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load project details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleSaveTracking = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const updated = await projectService.updateProject(id, {
        progress_percentage: Number(progressDraft),
        status: statusDraft,
        priority: priorityDraft,
      });
      hydrateState(updated);
      setFeedback("Project status, priority, and progress saved to MySQL.");
    } catch (err) {
      setError(extractApiError(err, "Unable to save project tracking."));
    } finally {
      setSubmitting(false);
    }
  };

  const openEditDetails = () => {
    setEditForm({
      title: project.title || "",
      description: project.description || "",
      requirements: project.requirements || "",
      start_date: project.start_date || "",
      expected_completion_date: project.expected_completion_date || "",
      budget: String(project.budget ?? 0),
    });
    setEditModalOpen(true);
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const updated = await projectService.updateProject(id, {
        ...editForm,
        budget: Number(editForm.budget) || 0,
      });
      hydrateState(updated);
      setEditModalOpen(false);
      setFeedback("Project specifications updated.");
    } catch (err) {
      setError(extractApiError(err, "Unable to update project details."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await projectService.addMilestone(id, milestoneForm);
      await reloadProject();
      setMilestoneModalOpen(false);
      setMilestoneForm({ title: "", description: "", due_date: "", status: "PENDING" });
      setFeedback("Milestone added to project roadmap.");
    } catch (err) {
      setError(extractApiError(err, "Unable to add milestone."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleMilestone = async (milestoneId, nextStatus) => {
    setError("");
    try {
      await projectService.updateMilestone(milestoneId, { status: nextStatus });
      await reloadProject();
      setFeedback("Milestone status updated.");
    } catch (err) {
      setError(extractApiError(err, "Unable to update milestone."));
    }
  };

  const handleDeleteMilestone = async (milestoneId) => {
    setError("");
    try {
      await projectService.deleteMilestone(milestoneId);
      await reloadProject();
      setFeedback("Milestone removed.");
    } catch (err) {
      setError(extractApiError(err, "Unable to delete milestone."));
    }
  };

  if (loading) return <Loader message="Loading project workspace..." />;
  if (!project) {
    return (
      <div className="glass-card" style={{ padding: 32 }}>
        <h2>Project Not Found</h2>
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}
        <Link to="/admin/projects" className="btn btn-secondary" style={{ marginTop: 14 }}>
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <Link to="/admin/projects" className="btn btn-ghost btn-sm" style={{ marginBottom: 8 }}>
            <ArrowLeft size={15} />
            Back to Client Projects
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--font-mono)", color: "var(--cyan)", fontWeight: 600 }}>
              {project.project_code}
            </span>
            <h1 className="page-title">{project.title}</h1>
            <StatusBadge status={project.status} />
            <StatusBadge status={project.priority} />
          </div>
          <p>
            Client: <strong>{project.company_name}</strong> ({project.client_name})
          </p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={openEditDetails}>
          <Edit3 size={15} />
          Edit Project Info
        </button>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="cards-grid-2">
        <div className="glass-card" style={{ padding: 24, display: "grid", gap: 14 }}>
          <h3 style={{ fontSize: "1.1rem" }}>Project Overview</h3>
          <p>{project.description || "No description provided."}</p>
          <div>
            <strong style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>REQUIREMENTS</strong>
            <p style={{ marginTop: 4 }}>{project.requirements || "No requirements specified."}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, paddingTop: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem" }}>
              <Calendar size={15} color="#22d3ee" /> Start: {project.start_date || "TBD"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem" }}>
              <Calendar size={15} color="#8b5cf6" /> Target: {project.expected_completion_date || "TBD"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem" }}>
              <DollarSign size={15} color="#22c55e" /> Budget: ${Number(project.budget || 0).toLocaleString()}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem" }}>
              <Users size={15} color="#3b82f6" /> Team: {(project.assigned_team || []).join(", ") || "Unassigned"}
            </div>
          </div>
        </div>

        <form onSubmit={handleSaveTracking} className="glass-card" style={{ padding: 24, display: "grid", gap: 16 }}>
          <h3 style={{ fontSize: "1.1rem" }}>Status & Progress Controls</h3>
          <ProjectProgressBar percentage={progressDraft} />

          <div className="form-group">
            <label className="form-label" htmlFor="progress_slider">
              Completion Percentage ({progressDraft}%)
            </label>
            <input
              id="progress_slider"
              type="range"
              min="0"
              max="100"
              value={progressDraft}
              onChange={(e) => setProgressDraft(Number(e.target.value))}
            />
          </div>

          <div className="cards-grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-control"
                value={statusDraft}
                onChange={(e) => setStatusDraft(e.target.value)}
              >
                <option value="PENDING">PENDING</option>
                <option value="ONGOING">ONGOING</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority</label>
              <select
                className="form-control"
                value={priorityDraft}
                onChange={(e) => setPriorityDraft(e.target.value)}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Save size={16} />
            {submitting ? "Saving..." : "Save Project Updates"}
          </button>
        </form>
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
          <h3 style={{ fontSize: "1.1rem" }}>Project Milestones ({project.milestones?.length || 0})</h3>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setMilestoneModalOpen(true)}>
            <Plus size={15} />
            Add Milestone
          </button>
        </div>

        <MilestoneList
          milestones={project.milestones || []}
          editable
          onToggleStatus={handleToggleMilestone}
          onDelete={handleDeleteMilestone}
        />
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: "1.1rem", marginBottom: 14 }}>Project Update History</h3>
        {!project.updates?.length ? (
          <p>No engineering notes logged yet.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {project.updates.map((u) => (
              <div
                key={u.id}
                style={{
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "rgba(8, 9, 20, 0.56)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <div style={{ fontSize: "0.78rem", color: "var(--cyan)", marginBottom: 4 }}>
                  {String(u.date).slice(0, 10)} • {u.author}
                </div>
                <div style={{ fontSize: "0.9rem" }}>{u.note}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Project Details" maxWidth={600}>
        <form onSubmit={handleSaveDetails} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Project Title *</label>
            <input
              className="form-control"
              value={editForm.title}
              onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </div>
          <div className="cards-grid-3" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-control"
                value={editForm.start_date}
                onChange={(e) => setEditForm((p) => ({ ...p, start_date: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Target Completion</label>
              <input
                type="date"
                className="form-control"
                value={editForm.expected_completion_date}
                onChange={(e) => setEditForm((p) => ({ ...p, expected_completion_date: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Budget</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={editForm.budget}
                onChange={(e) => setEditForm((p) => ({ ...p, budget: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              value={editForm.description}
              onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Requirements</label>
            <textarea
              className="form-control"
              value={editForm.requirements}
              onChange={(e) => setEditForm((p) => ({ ...p, requirements: e.target.value }))}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setEditModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={milestoneModalOpen} onClose={() => setMilestoneModalOpen(false)} title="Add Project Milestone">
        <form onSubmit={handleAddMilestone} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Milestone Title *</label>
            <input
              className="form-control"
              value={milestoneForm.title}
              onChange={(e) => setMilestoneForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Beta API Security Review"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              style={{ minHeight: 72 }}
              value={milestoneForm.description}
              onChange={(e) => setMilestoneForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="cards-grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Due Date</label>
              <input
                type="date"
                className="form-control"
                value={milestoneForm.due_date}
                onChange={(e) => setMilestoneForm((p) => ({ ...p, due_date: e.target.value }))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Initial Status</label>
              <select
                className="form-control"
                value={milestoneForm.status}
                onChange={(e) => setMilestoneForm((p) => ({ ...p, status: e.target.value }))}
              >
                <option value="PENDING">PENDING</option>
                <option value="IN_PROGRESS">IN_PROGRESS</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setMilestoneModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Adding..." : "Add Milestone"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
