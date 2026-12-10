import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import contactService from "../../services/contactService";
import { extractApiError } from "../../services/api";

const INITIAL_FORM = {
  full_name: "",
  email: "",
  phone: "",
  company_name: "",
  subject: "",
  message: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.full_name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (form.subject.trim().length < 3) {
      setError("Please enter a subject (at least 3 characters).");
      return;
    }
    if (form.message.trim().length < 10) {
      setError("Please describe your inquiry (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await contactService.submitInquiry(form);
      setSuccess(res?.message || "Your inquiry has been submitted.");
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(extractApiError(err, "Unable to send inquiry. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card" style={{ padding: 30, display: "grid", gap: 16 }}>
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{success}</span>
        </div>
      )}

      <div className="cards-grid-2" style={{ gap: 14 }}>
        <div className="form-group">
          <label className="form-label" htmlFor="contact_full_name">Full Name *</label>
          <input
            id="contact_full_name"
            name="full_name"
            className="form-control"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Elena Vance"
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contact_email">Work Email *</label>
          <input
            id="contact_email"
            name="email"
            type="email"
            className="form-control"
            value={form.email}
            onChange={handleChange}
            placeholder="elena@company.io"
            required
          />
        </div>
      </div>

      <div className="cards-grid-2" style={{ gap: 14 }}>
        <div className="form-group">
          <label className="form-label" htmlFor="contact_phone">Phone Number</label>
          <input
            id="contact_phone"
            name="phone"
            className="form-control"
            value={form.phone}
            onChange={handleChange}
            placeholder="+1 (555) 234-5678"
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="contact_company">Company Name</label>
          <input
            id="contact_company"
            name="company_name"
            className="form-control"
            value={form.company_name}
            onChange={handleChange}
            placeholder="NovaTech Systems"
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="contact_subject">Subject *</label>
        <input
          id="contact_subject"
          name="subject"
          className="form-control"
          value={form.subject}
          onChange={handleChange}
          placeholder="Enterprise AI Portal & Integration Scope"
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="contact_message">Project Details / Message *</label>
        <textarea
          id="contact_message"
          name="message"
          className="form-control"
          value={form.message}
          onChange={handleChange}
          placeholder="Tell us about your objectives, timeline, and technical requirements..."
          required
        />
      </div>

      <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
        <Send size={18} />
        {submitting ? "Transmitting Inquiry..." : "Send Inquiry"}
      </button>
    </form>
  );
}
