import { useCallback, useEffect, useState } from "react";
import { Calendar, Check, List, RefreshCw, X } from "lucide-react";
import appointmentService from "../../services/appointmentService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import Modal from "../../components/common/Modal";
import Pagination from "../../components/common/Pagination";
import SearchBar from "../../components/common/SearchBar";
import StatusBadge from "../../components/common/StatusBadge";
import AppointmentCalendar from "../../components/appointments/AppointmentCalendar";
import SlotPicker from "../../components/appointments/SlotPicker";

export default function ManageAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleStart, setRescheduleStart] = useState("");
  const [rescheduleEnd, setRescheduleEnd] = useState("");
  const [rescheduleNotes, setRescheduleNotes] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);

  const loadAppointments = useCallback(async () => {
    try {
      const res = await appointmentService.listAppointments({ search, status: statusFilter, page, limit: 15 });
      setAppointments(res.items);
      setPagination(res.pagination);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Unable to load appointments."));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    let active = true;
    appointmentService
      .listAppointments({ search, status: statusFilter, page, limit: 15 })
      .then((res) => {
        if (!active) return;
        setAppointments(res.items);
        setPagination(res.pagination);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load appointments."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, statusFilter, page]);

  useEffect(() => {
    if (!rescheduleDate) return;
    appointmentService
      .getAvailableSlots(rescheduleDate)
      .then((slots) => setAvailableSlots(slots))
      .catch(() => setAvailableSlots([]));
  }, [rescheduleDate]);

  const handleApprove = async (apt) => {
    setError("");
    setFeedback("");
    try {
      await appointmentService.approveAppointment(apt.id, "Confirmed via Admin Schedule.");
      setFeedback(`Approved ${apt.booking_reference} for ${apt.appointment_date} at ${apt.start_time.slice(0, 5)}.`);
      await loadAppointments();
    } catch (err) {
      setError(extractApiError(err, "Unable to approve appointment."));
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await appointmentService.rejectAppointment(rejectTarget.id, rejectReason);
      setFeedback(`Rejected ${rejectTarget.booking_reference}.`);
      setRejectTarget(null);
      setRejectReason("");
      await loadAppointments();
    } catch (err) {
      setError(extractApiError(err, "Unable to reject appointment."));
    } finally {
      setSubmitting(false);
    }
  };

  const openReschedule = (apt) => {
    setRescheduleTarget(apt);
    setRescheduleDate(apt.appointment_date);
    setRescheduleStart(apt.start_time);
    setRescheduleEnd(apt.end_time);
    setRescheduleNotes(apt.admin_notes || "");
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await appointmentService.rescheduleAppointment(rescheduleTarget.id, {
        appointment_date: rescheduleDate,
        start_time: rescheduleStart,
        end_time: rescheduleEnd,
        admin_notes: rescheduleNotes,
      });
      setFeedback(`Rescheduled ${rescheduleTarget.booking_reference} to ${rescheduleDate} at ${rescheduleStart.slice(0, 5)}.`);
      setRescheduleTarget(null);
      await loadAppointments();
    } catch (err) {
      setError(extractApiError(err, "Unable to reschedule appointment."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async (apt) => {
    setError("");
    try {
      await appointmentService.completeAppointment(apt.id);
      setFeedback(`Marked ${apt.booking_reference} as COMPLETED.`);
      await loadAppointments();
    } catch (err) {
      setError(extractApiError(err, "Unable to complete appointment."));
    }
  };

  const handleCancel = async (apt) => {
    setError("");
    try {
      await appointmentService.cancelAppointment(apt.id);
      setFeedback(`Cancelled ${apt.booking_reference}.`);
      await loadAppointments();
    } catch (err) {
      setError(extractApiError(err, "Unable to cancel appointment."));
    }
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Manage Appointments</h1>
          <p>Review client consultation requests, prevent double bookings, and organize the company schedule.</p>
        </div>
        <div className="tab-pills">
          <button
            type="button"
            className={`tab-pill${viewMode === "list" ? " active" : ""}`}
            onClick={() => setViewMode("list")}
          >
            <List size={14} style={{ display: "inline", marginRight: 6 }} />
            List
          </button>
          <button
            type="button"
            className={`tab-pill${viewMode === "calendar" ? " active" : ""}`}
            onClick={() => setViewMode("calendar")}
          >
            <Calendar size={14} style={{ display: "inline", marginRight: 6 }} />
            Calendar
          </button>
        </div>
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
            placeholder="Search by booking ref, client, company, or project..."
          />
          <select
            className="form-control"
            style={{ width: "auto" }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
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
          <Loader message="Loading appointments..." />
        ) : viewMode === "calendar" ? (
          <AppointmentCalendar
            appointments={appointments}
            onSelectAppointment={(apt) => openReschedule(apt)}
          />
        ) : appointments.length === 0 ? (
          <p style={{ textAlign: "center", padding: "30px 12px" }}>No matching appointments found.</p>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Client & Project</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((apt) => (
                  <tr key={apt.id}>
                    <td style={{ fontFamily: "var(--font-mono)", color: "var(--cyan)" }}>{apt.booking_reference}</td>
                    <td>
                      <div style={{ color: "var(--text-primary)", fontWeight: 600 }}>
                        {apt.client_name} ({apt.company_name})
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        {apt.project_title || "General Consultation"}
                      </div>
                    </td>
                    <td>
                      <div>{apt.appointment_date}</div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        {apt.start_time.slice(0, 5)} – {apt.end_time.slice(0, 5)}
                      </div>
                    </td>
                    <td><StatusBadge status={apt.meeting_type} /></td>
                    <td><StatusBadge status={apt.status} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {["PENDING", "RESCHEDULED"].includes(apt.status) && (
                          <>
                            <button
                              type="button"
                              className="icon-btn"
                              title="Approve Appointment"
                              style={{ width: 32, height: 32, color: "var(--success)", borderColor: "rgba(34,197,94,0.35)" }}
                              onClick={() => handleApprove(apt)}
                            >
                              <Check size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn"
                              title="Reject Appointment"
                              style={{ width: 32, height: 32, color: "var(--danger)", borderColor: "rgba(239,68,68,0.35)" }}
                              onClick={() => setRejectTarget(apt)}
                            >
                              <X size={15} />
                            </button>
                          </>
                        )}
                        {!["COMPLETED", "CANCELLED"].includes(apt.status) && (
                          <button
                            type="button"
                            className="icon-btn"
                            title="Reschedule"
                            style={{ width: 32, height: 32 }}
                            onClick={() => openReschedule(apt)}
                          >
                            <RefreshCw size={14} />
                          </button>
                        )}
                        {["APPROVED", "RESCHEDULED"].includes(apt.status) && (
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleComplete(apt)}
                          >
                            Complete
                          </button>
                        )}
                        {!["COMPLETED", "CANCELLED", "REJECTED"].includes(apt.status) && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleCancel(apt)}
                          >
                            Cancel
                          </button>
                        )}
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

      <Modal isOpen={Boolean(rejectTarget)} onClose={() => setRejectTarget(null)} title="Reject Appointment Request">
        <form onSubmit={handleRejectSubmit} style={{ display: "grid", gap: 14 }}>
          <p style={{ fontSize: "0.9rem" }}>
            Rejecting booking <strong>{rejectTarget?.booking_reference}</strong> for {rejectTarget?.company_name}.
          </p>
          <textarea
            className="form-control"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Provide reason for client notification..."
            required
          />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setRejectTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-danger" disabled={submitting}>
              {submitting ? "Rejecting..." : "Confirm Reject"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(rescheduleTarget)} onClose={() => setRescheduleTarget(null)} title="Reschedule Appointment" maxWidth={600}>
        <form onSubmit={handleRescheduleSubmit} style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">New Date *</label>
            <input
              type="date"
              className="form-control"
              min={new Date().toISOString().slice(0, 10)}
              value={rescheduleDate}
              onChange={(e) => setRescheduleDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Available Time Slots *</label>
            <SlotPicker
              slots={availableSlots}
              selectedStartTime={rescheduleStart}
              onSelect={(slot) => {
                setRescheduleStart(slot.start);
                setRescheduleEnd(slot.end);
              }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Reschedule Reason / Notes</label>
            <textarea
              className="form-control"
              style={{ minHeight: 72 }}
              value={rescheduleNotes}
              onChange={(e) => setRescheduleNotes(e.target.value)}
              placeholder="Explain new slot or meeting instructions..."
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setRescheduleTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Rescheduling..." : "Confirm Reschedule"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
