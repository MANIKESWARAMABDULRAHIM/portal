import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarCheck2, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import projectService from "../../services/projectService";
import appointmentService from "../../services/appointmentService";
import { extractApiError } from "../../services/api";
import SlotPicker from "../../components/appointments/SlotPicker";

const getTomorrowIso = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
};

export default function BookAppointment() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    client_name: user?.full_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    company_name: user?.company_name || "",
    project_id: "",
    requirements: user?.requirements || "",
    appointment_date: getTomorrowIso(),
    start_time: "",
    end_time: "",
    meeting_type: "ONLINE",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    projectService
      .listProjects({ limit: 50 })
      .then((res) => setProjects(res.items))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.appointment_date) return;
    appointmentService
      .getAvailableSlots(form.appointment_date)
      .then((slotList) => {
        setSlots(slotList);
        setForm((prev) => ({ ...prev, start_time: "", end_time: "" }));
      })
      .catch((err) => {
        setSlots([]);
        setError(extractApiError(err, "Unable to load slots for selected date."));
      });
  }, [form.appointment_date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");

    const todayIso = new Date().toISOString().slice(0, 10);
    if (form.appointment_date < todayIso) {
      setError("Past dates are not permitted for consultation bookings.");
      return;
    }
    if (!form.start_time) {
      setError("Please select an available time slot.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await appointmentService.createAppointment({
        project_id: form.project_id ? Number(form.project_id) : null,
        appointment_date: form.appointment_date,
        start_time: form.start_time,
        end_time: form.end_time,
        meeting_type: form.meeting_type,
        message: form.message || form.requirements,
      });
      setCreatedBooking(created);
    } catch (err) {
      setError(extractApiError(err, "Unable to submit appointment request."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 22, maxWidth: 920 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Book an Appointment</h1>
          <p>Select a future date and open consultation slot. Requests save as PENDING until Admin confirmation.</p>
        </div>
      </div>

      {createdBooking ? (
        <div className="glass-card" style={{ padding: 34, textAlign: "center", display: "grid", gap: 14 }}>
          <CheckCircle2 size={44} color="#22c55e" style={{ margin: "0 auto" }} />
          <h2 style={{ fontSize: "1.55rem" }}>Appointment Request Submitted</h2>
          <p>
            Booking Reference: <strong style={{ color: "var(--cyan)" }}>{createdBooking.booking_reference}</strong> •
            Status: <strong>{createdBooking.status}</strong>
          </p>
          <p style={{ fontSize: "0.9rem" }}>
            Requested Slot: {createdBooking.appointment_date} at {createdBooking.start_time.slice(0, 5)} (
            {createdBooking.meeting_type})
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 8 }}>
            <button type="button" className="btn btn-primary" onClick={() => navigate("/client/appointments")}>
              View My Appointments
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setCreatedBooking(null)}>
              Book Another Slot
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-card" style={{ padding: 28, display: "grid", gap: 18 }}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="cards-grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Client Name</label>
              <input className="form-control" value={form.client_name} disabled />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={form.email} disabled />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" value={form.phone} disabled />
            </div>
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input className="form-control" value={form.company_name} disabled />
            </div>
          </div>

          <div className="cards-grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Related Project</label>
              <select
                className="form-control"
                value={form.project_id}
                onChange={(e) => setForm((p) => ({ ...p, project_id: e.target.value }))}
              >
                <option value="">General Discovery / New Initiative</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.project_code} — {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Meeting Type *</label>
              <select
                className="form-control"
                value={form.meeting_type}
                onChange={(e) => setForm((p) => ({ ...p, meeting_type: e.target.value }))}
              >
                <option value="ONLINE">Online (Video Conference)</option>
                <option value="IN_PERSON">In Person (BIT-BREAK HQ)</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="apt_date">Preferred Date *</label>
            <input
              id="apt_date"
              type="date"
              className="form-control"
              min={new Date().toISOString().slice(0, 10)}
              value={form.appointment_date}
              onChange={(e) => {
                setError("");
                setForm((p) => ({ ...p, appointment_date: e.target.value }));
              }}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Preferred Available Time Slot *</label>
            <SlotPicker
              slots={slots}
              selectedStartTime={form.start_time}
              onSelect={(slot) => setForm((p) => ({ ...p, start_time: slot.start, end_time: slot.end }))}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Discussion Requirements</label>
            <input
              className="form-control"
              value={form.requirements}
              onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
              placeholder="Topics, architecture questions, or deliverables to review"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Additional Message</label>
            <textarea
              className="form-control"
              value={form.message}
              onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
              placeholder="Any attendees, agenda notes, or preparation details..."
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            <CalendarCheck2 size={18} />
            {submitting ? "Submitting Request..." : "Submit Booking Request"}
          </button>
        </form>
      )}
    </div>
  );
}
