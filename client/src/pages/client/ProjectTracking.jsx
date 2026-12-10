import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, ShieldCheck, Users } from "lucide-react";
import projectService from "../../services/projectService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import ProjectProgressBar from "../../components/projects/ProjectProgressBar";
import MilestoneList from "../../components/projects/MilestoneList";

export default function ProjectTracking() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    projectService
      .getProjectById(id)
      .then((item) => {
        if (active) setProject(item);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load project tracking."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader message="Loading project tracking..." />;
  if (!project) {
    return (
      <div className="glass-card" style={{ padding: 32 }}>
        <h2>Project Unavailable</h2>
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}
        <Link to="/client/projects" className="btn btn-secondary" style={{ marginTop: 14 }}>
          Back to My Projects
        </Link>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <Link to="/client/projects" className="btn btn-ghost btn-sm" style={{ marginBottom: 8 }}>
            <ArrowLeft size={15} />
            Back to My Projects
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "var(--font-mono)", color: "var(--cyan)", fontWeight: 600 }}>
              {project.project_code}
            </span>
            <h1 className="page-title">{project.title}</h1>
            <StatusBadge status={project.status} />
            <StatusBadge status={project.priority} />
          </div>
        </div>
        <span className="preview-pill">
          <ShieldCheck size={13} />
          Read-Only Client Tracking
        </span>
      </div>

      <div className="glass-card" style={{ padding: 24, display: "grid", gap: 16 }}>
        <ProjectProgressBar percentage={project.progress_percentage} />
        <p>{project.description || "No project description provided."}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, fontSize: "0.9rem", color: "var(--text-secondary)" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
            <Calendar size={15} color="#22d3ee" /> Start Date: <strong>{project.start_date || "TBD"}</strong>
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
            <Calendar size={15} color="#8b5cf6" /> Expected Completion: <strong>{project.expected_completion_date || "TBD"}</strong>
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
            <Users size={15} color="#3b82f6" /> Assigned Team: <strong>{(project.assigned_team || []).join(", ") || "BIT-BREAK Team"}</strong>
          </span>
        </div>
        {project.requirements && (
          <div style={{ paddingTop: 10, borderTop: "1px solid var(--border-color)" }}>
            <strong style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>APPROVED REQUIREMENTS</strong>
            <p style={{ marginTop: 4 }}>{project.requirements}</p>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: "1.1rem", marginBottom: 16 }}>
          Delivery Milestones ({project.milestones?.length || 0})
        </h3>
        <MilestoneList milestones={project.milestones || []} editable={false} />
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: "1.1rem", marginBottom: 14 }}>Engineering Progress Updates</h3>
        {!project.updates?.length ? (
          <p>No progress notes published yet.</p>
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
    </div>
  );
}
