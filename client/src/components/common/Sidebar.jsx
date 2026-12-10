import { NavLink } from "react-router-dom";
import { ChevronLeft, ChevronRight, Globe, LogOut, X } from "lucide-react";
import BrandLogo from "./BrandLogo";

export default function Sidebar({
  navSections = [],
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
  portalLabel = "PORTAL",
}) {
  return (
    <>
      <div
        className={`sidebar-overlay${mobileOpen ? " visible" : ""}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`portal-sidebar${collapsed ? " collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>
        <div className="sidebar-header">
          {!collapsed ? (
            <BrandLogo to="/" size={30} />
          ) : (
            <span style={{ fontWeight: 700, color: "var(--cyan)", fontFamily: "var(--font-display)" }}>BB</span>
          )}

          <button
            type="button"
            className="icon-btn"
            style={{ width: 32, height: 32 }}
            onClick={mobileOpen ? onCloseMobile : onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {mobileOpen ? <X size={16} /> : collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {!collapsed && (
          <div style={{ padding: "12px 16px 4px" }}>
            <span className="preview-pill" style={{ width: "100%", justifyContent: "center" }}>
              {portalLabel} WORKSPACE
            </span>
          </div>
        )}

        <nav className="sidebar-nav" aria-label={`${portalLabel} navigation`}>
          {navSections.map((section) => (
            <div key={section.label} style={{ display: "grid", gap: 4, marginBottom: 8 }}>
              {!collapsed && <div className="sidebar-section-label">{section.label}</div>}
              {section.items.map((item) => {
                const Icon = item.icon;
                const badgeCount = Number(item.badge) || 0;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
                  >
                    <Icon size={18} style={{ flexShrink: 0 }} />
                    {!collapsed && (
                      <span style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <span>{item.label}</span>
                        {badgeCount > 0 && (
                          <span
                            style={{
                              minWidth: 20,
                              height: 20,
                              padding: "0 6px",
                              borderRadius: 999,
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              background: "rgba(34, 211, 238, 0.18)",
                              border: "1px solid rgba(34, 211, 238, 0.4)",
                              color: "var(--cyan)",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {badgeCount}
                          </span>
                        )}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink to="/" className="sidebar-link" title="Public Website" onClick={onCloseMobile}>
            <Globe size={18} style={{ flexShrink: 0 }} />
            {!collapsed && <span>Public Website</span>}
          </NavLink>
          <button type="button" className="sidebar-link" onClick={onLogout} title="Logout" style={{ color: "#fca5a5" }}>
            <LogOut size={18} style={{ flexShrink: 0 }} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
