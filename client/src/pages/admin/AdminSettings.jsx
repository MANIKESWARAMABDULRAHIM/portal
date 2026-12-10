import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock, LogOut, Save, ShieldCheck, ShieldPlus, UserCog } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";
import api, { extractApiError } from "../../services/api";
import StatusBadge from "../../components/common/StatusBadge";

export default function AdminSettings() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    full_name: user?.full_name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwd, setPwd] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const [newAdmin, setNewAdmin] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [adminMsg, setAdminMsg] = useState("");
  const [adminErr, setAdminErr] = useState("");
  const [savingAdmin, setSavingAdmin] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setProfileMsg("");
    setProfileErr("");
    setSavingProfile(true);
    try {
      await authService.updateProfile(profile);
      await refreshUser();
      setProfileMsg("Administrator profile updated.");
    } catch (err) {
      setProfileErr(extractApiError(err, "Unable to update profile."));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (savingPwd) return;
    setPwdMsg("");
    setPwdErr("");
    if (pwd.new_password !== pwd.confirm_password) {
      setPwdErr("Confirmation password does not match.");
      return;
    }
    setSavingPwd(true);
    try {
      await authService.changePassword(pwd);
      setPwd({ current_password: "", new_password: "", confirm_password: "" });
      setPwdMsg("Password changed successfully.");
    } catch (err) {
      setPwdErr(extractApiError(err, "Unable to change password."));
    } finally {
      setSavingPwd(false);
    }
  };

  const handleProvisionAdmin = async (e) => {
    e.preventDefault();
    if (savingAdmin) return;
    setAdminMsg("");
    setAdminErr("");
    setSavingAdmin(true);
    try {
      const { data } = await api.post("/auth/admin/provision", newAdmin);
      setNewAdmin({ full_name: "", email: "", phone: "", password: "" });
      setAdminMsg(data?.message || "New administrator provisioned.");
    } catch (err) {
      setAdminErr(extractApiError(err, "Unable to provision administrator."));
    } finally {
      setSavingAdmin(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Admin Settings</h1>
          <p>Manage administrator profile, email, password security, account details, and admin provisioning.</p>
        </div>
        <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>
          <LogOut size={15} />
          Logout
        </button>
      </div>

      {/* Account Information */}
      <div className="glass-card" style={{ padding: 24, display: "grid", gap: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <ShieldCheck size={19} color="#22d3ee" />
            <h3 style={{ fontSize: "1.08rem" }}>Account Information</h3>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <StatusBadge status={user?.role || "ADMIN"} />
            <StatusBadge status={user?.account_status || "ACTIVE"} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, fontSize: "0.9rem" }}>
          <div><strong>User ID:</strong> #{user?.id}</div>
          <div><strong>Email:</strong> {user?.email}</div>
          <div><strong>Member Since:</strong> {user?.created_at ? String(user.created_at).slice(0, 10) : "—"}</div>
          <div><strong>Last Updated:</strong> {user?.updated_at ? String(user.updated_at).slice(0, 10) : "—"}</div>
        </div>
      </div>

      <div className="cards-grid-2">
        {/* Profile Form */}
        <form onSubmit={handleSaveProfile} className="glass-card" style={{ padding: 24, display: "grid", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <UserCog size={19} color="#22d3ee" />
            <h3 style={{ fontSize: "1.08rem" }}>Update Profile Details</h3>
          </div>
          {profileMsg && <div className="alert alert-success">{profileMsg}</div>}
          {profileErr && <div className="alert alert-error">{profileErr}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="adm_name">Full Name *</label>
            <input
              id="adm_name"
              className="form-control"
              value={profile.full_name}
              onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="adm_email">Email Address *</label>
            <input
              id="adm_email"
              type="email"
              className="form-control"
              value={profile.email}
              onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="adm_phone">Phone</label>
            <input
              id="adm_phone"
              className="form-control"
              value={profile.phone}
              onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={savingProfile}>
            <Save size={16} />
            {savingProfile ? "Saving..." : "Update Profile"}
          </button>
        </form>

        {/* Change Password */}
        <form onSubmit={handleChangePassword} className="glass-card" style={{ padding: 24, display: "grid", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <Lock size={19} color="#8b5cf6" />
            <h3 style={{ fontSize: "1.08rem" }}>Change Password</h3>
          </div>
          {pwdMsg && <div className="alert alert-success">{pwdMsg}</div>}
          {pwdErr && <div className="alert alert-error">{pwdErr}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="adm_cur_pwd">Current Password *</label>
            <input
              id="adm_cur_pwd"
              type="password"
              className="form-control"
              value={pwd.current_password}
              onChange={(e) => setPwd((p) => ({ ...p, current_password: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="adm_new_pwd">New Password (Min. 8 chars) *</label>
            <input
              id="adm_new_pwd"
              type="password"
              className="form-control"
              minLength={8}
              value={pwd.new_password}
              onChange={(e) => setPwd((p) => ({ ...p, new_password: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="adm_conf_pwd">Confirm New Password *</label>
            <input
              id="adm_conf_pwd"
              type="password"
              className="form-control"
              minLength={8}
              value={pwd.confirm_password}
              onChange={(e) => setPwd((p) => ({ ...p, confirm_password: e.target.value }))}
              required
            />
          </div>
          <button type="submit" className="btn btn-secondary" disabled={savingPwd}>
            {savingPwd ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>

      {/* Provision New Admin */}
      <form onSubmit={handleProvisionAdmin} className="glass-card" style={{ padding: 24, display: "grid", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <ShieldPlus size={19} color="#22c55e" />
          <h3 style={{ fontSize: "1.08rem" }}>Provision Authorized Administrator</h3>
        </div>
        <p style={{ fontSize: "0.88rem" }}>
          Administrator accounts can only be provisioned by an existing authenticated administrator.
        </p>
        {adminMsg && <div className="alert alert-success">{adminMsg}</div>}
        {adminErr && <div className="alert alert-error">{adminErr}</div>}

        <div className="cards-grid-2" style={{ gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              className="form-control"
              value={newAdmin.full_name}
              onChange={(e) => setNewAdmin((p) => ({ ...p, full_name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Work Email *</label>
            <input
              type="email"
              className="form-control"
              value={newAdmin.email}
              onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              className="form-control"
              value={newAdmin.phone}
              onChange={(e) => setNewAdmin((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Initial Password (Min. 10 chars) *</label>
            <input
              type="password"
              className="form-control"
              value={newAdmin.password}
              onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))}
              minLength={10}
              required
            />
          </div>
        </div>
        <div>
          <button type="submit" className="btn btn-primary" disabled={savingAdmin}>
            {savingAdmin ? "Provisioning..." : "Provision Admin Account"}
          </button>
        </div>
      </form>
    </div>
  );
}
