import { useState } from "react";
import { Lock, Save, UserCog } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";
import { extractApiError } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";

export default function MyProfile() {
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    company_name: user?.company_name || "",
    requirements: user?.requirements || "",
  });
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");

  const [pwd, setPwd] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setSaving(true);
    try {
      await authService.updateProfile(form);
      await refreshUser();
      setProfileMsg("Your profile has been updated.");
    } catch (err) {
      setProfileErr(extractApiError(err, "Unable to update profile."));
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg("");
    setPwdErr("");
    if (pwd.new_password !== pwd.confirm_password) {
      setPwdErr("Confirmation password does not match.");
      return;
    }
    setPwdSaving(true);
    try {
      await authService.changePassword(pwd);
      setPwd({ current_password: "", new_password: "", confirm_password: "" });
      setPwdMsg("Password changed successfully.");
    } catch (err) {
      setPwdErr(extractApiError(err, "Unable to change password."));
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">My Profile</h1>
          <p>Update your organization details, project requirements, and account password.</p>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <StatusBadge status={user?.account_status || "APPROVED"} />
          <span className="preview-pill">Live Auth API Connected</span>
        </div>
      </div>

      <div className="cards-grid-2">
        <form onSubmit={handleSaveProfile} className="glass-card" style={{ padding: 24, display: "grid", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <UserCog size={19} color="#22d3ee" />
            <h3 style={{ fontSize: "1.08rem" }}>Organization & Contact Details</h3>
          </div>
          {profileMsg && <div className="alert alert-success">{profileMsg}</div>}
          {profileErr && <div className="alert alert-error">{profileErr}</div>}

          <div className="form-group">
            <label className="form-label">Email (Verified Account)</label>
            <input className="form-control" value={user?.email || ""} disabled />
          </div>
          <div className="cards-grid-2" style={{ gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                className="form-control"
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                className="form-control"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Company Name *</label>
            <input
              className="form-control"
              value={form.company_name}
              onChange={(e) => setForm((p) => ({ ...p, company_name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">General Project Requirements</label>
            <textarea
              className="form-control"
              value={form.requirements}
              onChange={(e) => setForm((p) => ({ ...p, requirements: e.target.value }))}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="glass-card" style={{ padding: 24, display: "grid", gap: 14, alignContent: "start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <Lock size={19} color="#8b5cf6" />
            <h3 style={{ fontSize: "1.08rem" }}>Change Password</h3>
          </div>
          {pwdMsg && <div className="alert alert-success">{pwdMsg}</div>}
          {pwdErr && <div className="alert alert-error">{pwdErr}</div>}

          <div className="form-group">
            <label className="form-label">Current Password *</label>
            <input
              type="password"
              className="form-control"
              value={pwd.current_password}
              onChange={(e) => setPwd((p) => ({ ...p, current_password: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password (Min. 8 chars) *</label>
            <input
              type="password"
              className="form-control"
              value={pwd.new_password}
              onChange={(e) => setPwd((p) => ({ ...p, new_password: e.target.value }))}
              minLength={8}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password *</label>
            <input
              type="password"
              className="form-control"
              value={pwd.confirm_password}
              onChange={(e) => setPwd((p) => ({ ...p, confirm_password: e.target.value }))}
              minLength={8}
              required
            />
          </div>
          <button type="submit" className="btn btn-secondary" disabled={pwdSaving}>
            {pwdSaving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
