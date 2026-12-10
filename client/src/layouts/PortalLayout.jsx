import { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { Menu, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/common/Sidebar";
import SearchBar from "../components/common/SearchBar";
import NotificationDropdown from "../components/notifications/NotificationDropdown";
import Ambient3DBackdrop from "../components/common/Ambient3DBackdrop";

export default function PortalLayout({
  navSections,
  portalLabel,
  notificationsPath,
  profilePath,
  searchPlaceholder,
  onQuickSearchPath,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [topSearch, setTopSearch] = useState("");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onQuickSearchPath) {
      navigate(`${onQuickSearchPath}${topSearch ? `?q=${encodeURIComponent(topSearch)}` : ""}`);
    }
  };

  return (
    <div className="portal-shell">
      <Ambient3DBackdrop />
      <Sidebar
        navSections={navSections}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((p) => !p)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
        portalLabel={portalLabel}
      />

      <div className="portal-main">
        <header className="portal-topbar">
          <div className="portal-topbar-left">
            <button
              type="button"
              className="icon-btn portal-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>

            <form onSubmit={handleSearchSubmit} style={{ flex: 1, maxWidth: 420 }}>
              <SearchBar
                value={topSearch}
                onChange={setTopSearch}
                placeholder={searchPlaceholder}
                ariaLabel={searchPlaceholder}
              />
            </form>
          </div>

          <div className="portal-topbar-right">
            <NotificationDropdown
              role={user?.role}
              clientId={user?.client_id}
              viewAllPath={notificationsPath}
            />

            <Link
              to={profilePath}
              className="btn btn-secondary btn-sm"
              style={{ gap: 9, padding: "6px 12px" }}
              title="Account Profile & Settings"
            >
              <User size={16} color="#22d3ee" />
              <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.15 }}>
                <span style={{ fontSize: "0.84rem", fontWeight: 600 }}>{user?.full_name || "Portal User"}</span>
                <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{user?.role || portalLabel}</span>
              </span>
            </Link>
          </div>
        </header>

        <main className="portal-content page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
