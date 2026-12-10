import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Building2, CheckCircle2, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import Modal from "../../components/common/Modal";
import BrandLogo from "../../components/common/BrandLogo";
import { useAuth } from "../../context/AuthContext";
import { extractApiError } from "../../services/api";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    company_name: "",
    requirements: "",
    password: "",
    confirm_password: "",
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);
  const [termsOpen, setTermsOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (form.full_name.trim().length < 2) return "Full name must be at least 2 characters.";
    if (!form.email.includes("@")) return "Please enter a valid email address.";
    if (form.phone.trim().length < 6) return "Please enter a valid phone number.";
    if (form.company_name.trim().length < 2) return "Company name must be at least 2 characters.";
    if (form.password.length < 8) return "Password must be at least 8 characters long.";
    if (form.password !== form.confirm_password) return "Passwords do not match.";
    if (!acceptedTerms) return "Please accept the BIT-BREAK Portal Terms of Service.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await register(form);
      setSuccessData(res?.data?.user || { email: form.email, company_name: form.company_name });
      setTimeout(() => {
        navigate("/pending-approval", { state: { registeredUser: res?.data?.user } });
      }, 1200);
    } catch (err) {
      setError(extractApiError(err, "Registration failed. Please verify your details."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page page-enter">
      <div className="auth-visual-panel">
        <div style={{ marginBottom: 18 }}>
          <BrandLogo />
        </div>
        <span className="section-eyebrow">Client Onboarding</span>
        <h1 style={{ fontSize: "2.15rem", marginBottom: 14 }}>
          Partner With <span className="gradient-text">BIT-BREAK</span>
        </h1>
        <p style={{ marginBottom: 22 }}>
          Create your organization’s Client Portal account. Every new client registration is reviewed by an
          administrator before full project and appointment tools are unlocked.
        </p>

        <div className="visual-showcase-frame" style={{ height: 220, marginBottom: 22 }}>
          <img
            src="/images/services-ai-mesh.jpg"
            alt="BIT-BREAK Enterprise Digital Ecosystem"
            className="visual-showcase-img"
          />
          <div className="hero-core-scan" />
          <div className="visual-showcase-overlay">
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--cyan)" }}>
              ISOLATED CLIENT COMMAND HUB
            </span>
            <span className="status-badge badge-purple">RBAC Verified</span>
          </div>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          {[
            "Dedicated client workspace with isolated project telemetry",
            "Structured requirement intake and milestone progress tracking",
            "Conflict-free consultation booking with instant notifications",
          ].map((item) => (
            <div key={item} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "0.93rem" }}>
              <CheckCircle2 size={18} color="#22d3ee" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card auth-card" style={{ boxShadow: "var(--shadow-card), var(--shadow-glow)" }}>
        <h2 style={{ fontSize: "1.7rem", marginBottom: 8 }}>Create Client Account</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 22 }}>
          Register your company to join the BIT-BREAK Client Portal.
        </p>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
            {error}
          </div>
        )}

        {successData && (
          <div className="alert alert-success" role="status" style={{ marginBottom: 16 }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Account created for <strong>{successData.email}</strong>! Redirecting to approval status...
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 15 }}>
          <div className="cards-grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg_full_name">Full Name *</label>
              <div className="input-wrapper">
                <User size={16} className="input-icon" />
                <input
                  id="reg_full_name"
                  name="full_name"
                  className="form-control has-left-icon"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Elena Vance"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg_phone">Phone Number *</label>
              <div className="input-wrapper">
                <Phone size={16} className="input-icon" />
                <input
                  id="reg_phone"
                  name="phone"
                  className="form-control has-left-icon"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+1-555-0142"
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg_email">Work Email *</label>
            <div className="input-wrapper">
              <Mail size={16} className="input-icon" />
              <input
                id="reg_email"
                name="email"
                type="email"
                className="form-control has-left-icon"
                value={form.email}
                onChange={handleChange}
                placeholder="elena@novatech.io"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg_company">Company Name *</label>
            <div className="input-wrapper">
              <Building2 size={16} className="input-icon" />
              <input
                id="reg_company"
                name="company_name"
                className="form-control has-left-icon"
                value={form.company_name}
                onChange={handleChange}
                placeholder="NovaTech Systems"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg_requirements">Initial Project Requirements (Optional)</label>
            <textarea
              id="reg_requirements"
              name="requirements"
              className="form-control"
              style={{ minHeight: 80 }}
              value={form.requirements}
              onChange={handleChange}
              placeholder="Briefly describe the platform, AI system, or integration you want to build..."
            />
          </div>

          <div className="cards-grid-2" style={{ gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg_password">Password *</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="reg_password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  className="form-control has-left-icon has-right-icon"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Min. 8 characters"
                  required
                />
                <button
                  type="button"
                  className="input-action-btn"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg_confirm">Confirm Password *</label>
              <div className="input-wrapper">
                <Lock size={16} className="input-icon" />
                <input
                  id="reg_confirm"
                  name="confirm_password"
                  type={showPassword ? "text" : "password"}
                  className="form-control has-left-icon"
                  value={form.confirm_password}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  required
                />
              </div>
            </div>
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 9, fontSize: "0.87rem", color: "var(--text-secondary)", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
            />
            <span>
              I accept the{" "}
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                style={{ background: "none", border: "none", color: "var(--cyan)", padding: 0, cursor: "pointer", textDecoration: "underline" }}
              >
                BIT-BREAK Portal Terms
              </button>
            </span>
          </label>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? "Creating Account..." : "Submit Registration"}
            <ArrowRight size={18} />
          </button>
        </form>

        <p style={{ marginTop: 20, textAlign: "center", fontSize: "0.9rem" }}>
          Already registered?{" "}
          <Link to="/login" style={{ color: "var(--cyan)", fontWeight: 600 }}>
            Sign In
          </Link>
        </p>
      </div>

      <Modal isOpen={termsOpen} onClose={() => setTermsOpen(false)} title="BIT-BREAK Portal Terms">
        <p style={{ marginBottom: 14, fontSize: "0.92rem" }}>
          By registering for the BIT-BREAK Client Portal, you confirm that your organization information is accurate
          and consent to administrator verification prior to workspace activation.
        </p>
        <p style={{ marginBottom: 20, fontSize: "0.92rem" }}>
          All project specifications, milestones, and appointment logs are protected by strict tenant isolation and
          encrypted session cookies.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setTermsOpen(false)}>
          Close
        </button>
      </Modal>
    </div>
  );
}
