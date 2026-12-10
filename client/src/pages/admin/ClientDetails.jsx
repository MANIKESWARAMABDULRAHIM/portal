import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Building2, CalendarClock, FolderKanban, Mail, Phone } from "lucide-react";
import clientService from "../../services/clientService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";
import ProjectProgressBar from "../../components/projects/ProjectProgressBar";
import ActivityFeed from "../../components/dashboard/ActivityFeed";

export default function ClientDetails() {
  const { id } = useParams();
  const [client, setClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadAll = async () => {
    try {
      const detail = await clientService.getClientById(id);
      setClient(detail);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Unable to load client details."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    clientService
      .getClientById(id)
      .then((detail) => {
        if (active) setClient(detail);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load client details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleStatusAction = async (type) => {
    setError("");
    try {
      if (type === "approve") {
        await clientService.approveClient(id);
        setFeedback("Client registration approved.");
      } else {
        await clientService.rejectClient(id, "Rejected on client profile review.");
        setFeedback("Client registration rejected.");
      }
      await loadAll();
    } catch (err) {
      setError(extractApiError(err, "Action failed."));
    }
  };

  if (loading) return <Loader message="Loading client profile..." />;
  if (!client) {
    return (
      <div className="glass-card" style={{ padding: 32 }}>
        <h2>Client Not Found</h2>
        {error && <div className="alert alert-error" style={{ marginTop: 12 }}>{error}</div>}
        <Link to="/admin/clients" className="btn btn-secondary" style={{ marginTop: 16 }}>
          Back to Clients
        </Link>
      </div>
    );
  }

  const projects = client.projects || [];
  const appointments = client.appointments || [];
  const activities = client.activities || [];

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <Link to="/admin/clients" className="btn btn-ghost btn-sm" style={{ marginBottom: 8 }}>
            <ArrowLeft size={15} />
            Back to Clients
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h1 className="page-title">{client.full_name}</h1>
            <StatusBadge status={client.account_status} />
          </div>
          <p>{client.company_name} • Client ID #{client.client_id}</p>
        </div>

        {client.account_status === "PENDING" && (
          <div style={{ display: "flex", gap: 10 }}>
            <button type="button" className="btn btn-primary" onClick={() => handleStatusAction("approve")}>
              Approve Client
            </button>
            <button type="button" className="btn btn-danger" onClick={() => handleStatusAction("reject")}>
              Reject Client
            </button>
          </div>
        )}
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="cards-grid-2">
        <div className="glass-card" style={{ padding: 24, display: "grid", gap: 14 }}>
          <h3 style={{ fontSize: "1.08rem" }}>Profile Information</h3>
          <div style={{ display: "grid", gap: 10, fontSize: "0.92rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Building2 size={16} color="#22d3ee" /> <strong>Company:</strong> {client.company_name}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Mail size={16} color="#8b5cf6" /> <strong>Email:</strong> {client.email}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <Phone size={16} color="#3b82f6" /> <strong>Phone:</strong> {client.phone || "Not provided"}
            </div>
            <div>
              <strong>Registration Date:</strong> {String(client.registration_date).slice(0, 10)}
            </div>
            <div>
              <strong>Submitted Requirements:</strong>
              <p style={{ marginTop: 4 }}>{client.requirements || "No requirements listed."}</p>
            </div>
          </div>
        </div>

        <ActivityFeed items={activities} title="Client Activity History" />
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 16 }}>
          <FolderKanban size={18} color="#8b5cf6" />
          <h3 style={{ fontSize: "1.08rem" }}>Associated Projects & History ({projects.length})</h3>
        </div>
        {projects.length === 0 ? (
          <p>No projects currently assigned to this client.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {projects.map((p) => (
              <Link
                key={p.id}
                to={`/admin/projects/${p.id}`}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: "rgba(8, 9, 20, 0.58)",
                  border: "1px solid var(--border-color)",
                  display: "grid",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
                      {p.project_code}
                    </span>
                    <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{p.title}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <StatusBadge status={p.priority} />
                    <StatusBadge status={p.status} />
                  </div>
                </div>
                <ProjectProgressBar percentage={p.progress_percentage} />
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="glass-card" style={{ padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 16 }}>
          <CalendarClock size={18} color="#22d3ee" />
          <h3 style={{ fontSize: "1.08rem" }}>Appointment History ({appointments.length})</h3>
        </div>
        {appointments.length === 0 ? (
          <p>No appointments booked by this client.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Project</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontFamily: "var(--font-mono)", color: "var(--cyan)" }}>{a.booking_reference}</td>
                    <td>{a.appointment_date} • {a.start_time.slice(0, 5)}</td>
                    <td><StatusBadge status={a.meeting_type} /></td>
                    <td>{a.project_title || "General Consultation"}</td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
