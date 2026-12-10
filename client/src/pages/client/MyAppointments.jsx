import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarPlus, XCircle } from "lucide-react";
import appointmentService from "../../services/appointmentService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await appointmentService.listAppointments({ status: statusFilter });
      setAppointments(res.items);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Unable to load your appointments."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    let active = true;
    appointmentService
      .listAppointments({ status: statusFilter })
      .then((res) => {
        if (active) setAppointments(res.items);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load your appointments."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleCancel = async (apt) => {
    setError("");
    try {
      await appointmentService.cancelAppointment(apt.id);
      setFeedback(`Cancelled booking ${apt.booking_reference}.`);
      await load();
    } catch (err) {
      setError(extractApiError(err, "Unable to cancel appointment."));
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p>View consultation history, confirmed time slots, and administrator feedback.</p>
        </div>
        <Link to="/client/book-appointment" className="btn btn-primary btn-sm">
          <CalendarPlus size={15} />
          Book New Slot
        </Link>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="glass-card" style={{ padding: 22 }}>
        <div className="filter-toolbar">
          <select
            className="form-control"
            style={{ width: "auto" }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter appointments by status"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="RESCHEDULED">Rescheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <Loader message="Loading your appointments..." />
        ) : appointments.length === 0 ? (
          <p style={{ textAlign: "center", padding: "30px 12px" }}>No appointments found.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {appointments.map((apt) => (
              <div
                key={apt.id}
                style={{
                  padding: 18,
                  borderRadius: 14,
                  background: "rgba(8, 9, 20, 0.58)",
                  border: "1px solid var(--border-color)",
                  display: "grid",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--cyan)" }}>
                      {apt.booking_reference}
                    </span>
                    <div style={{ fontWeight: 600, fontSize: "1.02rem", color: "var(--text-primary)" }}>
                      {apt.project_title || "Consultation"}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <StatusBadge status={apt.meeting_type} />
                    <StatusBadge status={apt.status} />
                  </div>
                </div>

                <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                  <strong>Scheduled:</strong> {apt.appointment_date} • {apt.start_time.slice(0, 5)} – {apt.end_time.slice(0, 5)}
                </div>
                {apt.message && <p style={{ fontSize: "0.86rem" }}>"{apt.message}"</p>}
                {apt.admin_notes && (
                  <div className="alert alert-success" style={{ padding: "9px 12px" }}>
                    <strong>Admin Note:</strong> {apt.admin_notes}
                  </div>
                )}
                {apt.rejection_reason && (
                  <div className="alert alert-error" style={{ padding: "9px 12px" }}>
                    <strong>Rejection Reason:</strong> {apt.rejection_reason}
                  </div>
                )}

                {["PENDING", "APPROVED", "RESCHEDULED"].includes(apt.status) && (
                  <div>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(apt)}
                    >
                      <XCircle size={14} />
                      Cancel Request
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
