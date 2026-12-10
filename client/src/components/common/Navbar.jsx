import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { Bell, LayoutDashboard, LogOut, Menu, Search, UserCog, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import BrandLogo from "./BrandLogo";
import Modal from "./Modal";
import SearchBar from "./SearchBar";

const PUBLIC_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact" },
];

const QUICK_SEARCH_ITEMS = [
  { title: "AI & Intelligent Systems", desc: "Custom LLM workflows, predictive models, and automation pipelines.", to: "/services" },
  { title: "Full-Stack Enterprise Web Apps", desc: "React, Node.js, and relational MySQL cloud platforms.", to: "/services" },
  { title: "Client Project Portal", desc: "Track project milestones, progress, and team deliverables.", to: "/login" },
  { title: "Appointment Scheduling", desc: "Book online or in-person consultations with BIT-BREAK architects.", to: "/login" },
  { title: "About BIT-BREAK", desc: "Learn about our engineering leadership, mission, and delivery process.", to: "/about" },
  { title: "Contact BIT-BREAK", desc: "Start a conversation or submit your digital transformation inquiry.", to: "/contact" },
];

export default function Navbar() {
  const { user, isAuthenticated, isApproved, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dashboardPath = isAdmin
    ? "/admin/dashboard"
    : isApproved
      ? "/client/dashboard"
      : "/pending-approval";
  const profilePath = isAdmin ? "/admin/settings" : "/client/profile";
  const notificationsPath = isAdmin ? "/admin/notifications" : "/client/notifications";

  const filteredItems = QUICK_SEARCH_ITEMS.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate("/login");
  };

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <BrandLogo />

          <nav className="nav-links" aria-label="Primary navigation">
            {PUBLIC_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav-actions nav-actions-desktop">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search site"
              title="Search BIT-BREAK"
            >
              <Search size={18} />
            </button>

            {isAuthenticated ? (
              <>
                {isApproved && (
                  <>
                    <Link
                      to={notificationsPath}
                      className="icon-btn"
                      title="Notifications"
                      aria-label="Notifications"
                    >
                      <Bell size={18} />
                    </Link>
                    <Link
                      to={profilePath}
                      className="btn btn-ghost btn-sm"
                      title="Edit Profile"
                    >
                      <UserCog size={16} />
                      Edit Profile
                    </Link>
                  </>
                )}
                <Link to={dashboardPath} className="btn btn-secondary btn-sm">
                  <LayoutDashboard size={16} />
                  {user?.role === "ADMIN" ? "Admin Portal" : isApproved ? "Client Portal" : "Status"}
                </Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
                  <LogOut size={16} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Sign In
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <div className="mobile-menu-toggle">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search site"
              title="Search BIT-BREAK"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="mobile-drawer">
            {PUBLIC_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
            <div style={{ height: 1, background: "var(--border-color)", margin: "6px 0" }} />
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-primary"
                >
                  <LayoutDashboard size={16} />
                  {user?.role === "ADMIN" ? "Admin Portal" : isApproved ? "Client Portal" : "Approval Status"}
                </Link>
                {isApproved && (
                  <>
                    <Link
                      to={profilePath}
                      onClick={() => setMobileOpen(false)}
                      className="btn btn-secondary"
                    >
                      <UserCog size={16} />
                      Edit Profile
                    </Link>
                    <Link
                      to={notificationsPath}
                      onClick={() => setMobileOpen(false)}
                      className="btn btn-secondary"
                    >
                      <Bell size={16} />
                      Notifications
                    </Link>
                  </>
                )}
                <button type="button" className="btn btn-danger" onClick={handleLogout}>
                  <LogOut size={16} />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-secondary">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>
        )}
      </header>

      <Modal isOpen={searchOpen} onClose={() => setSearchOpen(false)} title="Quick Search">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search services, portal features, or pages..."
          ariaLabel="Search BIT-BREAK"
        />
        <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
          {filteredItems.length === 0 ? (
            <p style={{ textAlign: "center", padding: "20px 0" }}>No matching results found.</p>
          ) : (
            filteredItems.map((item) => (
              <Link
                key={item.title}
                to={item.to}
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="glass-card glass-card-hover"
                style={{ padding: "14px 16px" }}
              >
                <div style={{ fontWeight: 600, fontSize: "0.96rem", marginBottom: 4 }}>{item.title}</div>
                <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>{item.desc}</div>
              </Link>
            ))
          )}
        </div>
      </Modal>
    </>
  );
}
