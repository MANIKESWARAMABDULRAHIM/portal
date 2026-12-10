import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import BrandLogo from "../../components/common/BrandLogo";
import FuturisticHeroVisual from "../../components/common/FuturisticHeroVisual";
import Modal from "../../components/common/Modal";
import { useAuth } from "../../context/AuthContext";
import { extractApiError } from "../../services/api";

export default function Login() {
  const { user, isApproved, login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "", rememberMe: true });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role === "ADMIN") {
      navigate("/admin/dashboard", { replace: true });
    } else if (isApproved) {
      navigate("/client/dashboard", { replace: true });
    } else {
      navigate("/pending-approval", { replace: true });
    }
  }, [user, isApproved, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await login(form);
      const loggedIn = res?.data?.user;
      if (loggedIn?.role === "ADMIN") {
        navigate("/admin/dashboard", { replace: true });
      } else if (loggedIn?.account_status === "APPROVED" || loggedIn?.account_status === "ACTIVE") {
        navigate("/client/dashboard", { replace: true });
      } else {
        navigate("/pending-approval", { replace: true });
      }
    } catch (err) {
      setError(extractApiError(err, "Sign in failed. Please check your credentials."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page page-enter">
      <div className="auth-visual-panel">
        <div style={{ marginBottom: 20 }}>
          <BrandLogo />
        </div>
        <h1 style={{ fontSize: "2.1rem", marginBottom: 12 }}>
          Access Your <span className="gradient-text">BIT-BREAK Command Portal</span>
        </h1>
        <p style={{ marginBottom: 26 }}>
          Manage digital initiatives, inspect live milestones, and schedule consultations with our architecture team.
        </p>
        <FuturisticHeroVisual />
      </div>

      <div className="glass-card auth-card" style={{ boxShadow: "var(--shadow-card), var(--shadow-glow)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <ShieldCheck size={20} color="#22d3ee" />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--cyan)" }}>
            SECURE SESSION AUTHENTICATION
          </span>
        </div>
        <h2 style={{ fontSize: "1.75rem", marginBottom: 8 }}>Sign In</h2>
        <p style={{ fontSize: "0.92rem", marginBottom: 24 }}>
          Enter your BIT-BREAK Admin or Client credentials below.
        </p>

        {error && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 18 }}>
          <div className="form-group">
            <label className="form-label" htmlFor="login_email">Email Address</label>
            <div className="input-wrapper">
              <Mail size={17} className="input-icon" />
              <input
                id="login_email"
                type="email"
                className="form-control has-left-icon"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@company.io"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login_password">Password</label>
            <div className="input-wrapper">
              <Lock size={17} className="input-icon" />
              <input
                id="login_password"
                type={showPassword ? "text" : "password"}
                className="form-control has-left-icon has-right-icon"
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="input-action-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "0.88rem", color: "var(--text-secondary)", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.rememberMe}
                onChange={(e) => setForm((p) => ({ ...p, rememberMe: e.target.checked }))}
              />
              Remember me for 7 days
            </label>
            <button
              type="button"
              className="btn-ghost"
              style={{ border: "none", padding: 0, fontSize: "0.88rem", color: "var(--secondary-purple)", cursor: "pointer" }}
              onClick={() => setForgotOpen(true)}
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? "Authenticating..." : "Sign In"}
            <ArrowRight size={18} />
          </button>
        </form>

        <p style={{ marginTop: 22, textAlign: "center", fontSize: "0.9rem" }}>
          New client organization?{" "}
          <Link to="/register" style={{ color: "var(--cyan)", fontWeight: 600 }}>
            Create Account
          </Link>
        </p>
      </div>

      <Modal isOpen={forgotOpen} onClose={() => setForgotOpen(false)} title="Password Recovery">
        <p style={{ marginBottom: 16 }}>
          For enterprise security, password resets for approved client and administrator accounts are verified
          through BIT-BREAK support.
        </p>
        <p style={{ marginBottom: 22, fontSize: "0.9rem" }}>
          Contact our team via the{" "}
          <Link to="/contact" onClick={() => setForgotOpen(false)} style={{ color: "var(--cyan)", fontWeight: 600 }}>
            Contact page
          </Link>{" "}
          or email <strong>hello@bit-break.io</strong> from your registered corporate address.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => setForgotOpen(false)}>
          Got It
        </button>
      </Modal>
    </div>
  );
}
