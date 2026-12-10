import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import notificationService from "../../services/notificationService";

export default function NotificationDropdown({ viewAllPath }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const panelRef = useRef(null);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await notificationService.listNotifications({ limit: 8 });
      setItems(res.items);
      setUnreadCount(res.unreadCount);
    } catch {
      // ignore transient polling failure
    }
  }, []);

  useEffect(() => {
    let active = true;
    notificationService
      .listNotifications({ limit: 8 })
      .then((res) => {
        if (active) {
          setItems(res.items);
          setUnreadCount(res.unreadCount);
        }
      })
      .catch(() => {});

    const timer = setInterval(() => {
      if (active) loadNotifications();
    }, 30000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [loadNotifications]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const handleMarkRead = async (id) => {
    await notificationService.markAsRead(id);
    await loadNotifications();
  };

  const handleMarkAll = async () => {
    await notificationService.markAllAsRead();
    await loadNotifications();
  };

  return (
    <div className="dropdown-anchor" ref={panelRef}>
      <button
        type="button"
        className="icon-btn"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) loadNotifications();
        }}
        aria-label="Toggle notifications"
        aria-expanded={open}
      >
        <Bell size={18} />
        {unreadCount > 0 && <span className="notif-badge-dot">{unreadCount}</span>}
      </button>

      {open && (
        <div className="glass-card dropdown-panel page-enter">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <strong style={{ fontSize: "0.95rem" }}>Notifications ({unreadCount} unread)</strong>
            {unreadCount > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleMarkAll}>
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
          </div>

          <div style={{ display: "grid", gap: 8, maxHeight: 300, overflowY: "auto" }}>
            {items.length === 0 ? (
              <p style={{ fontSize: "0.86rem", textAlign: "center", padding: "18px 0" }}>
                No notifications right now.
              </p>
            ) : (
              items.slice(0, 6).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => !n.is_read && handleMarkRead(n.id)}
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: 10,
                    border: "1px solid var(--border-color)",
                    background: n.is_read ? "rgba(8, 9, 20, 0.45)" : "rgba(139, 92, 246, 0.14)",
                    cursor: n.is_read ? "default" : "pointer",
                    color: "var(--text-primary)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 3 }}>
                    <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{n.title}</span>
                    {!n.is_read && <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--cyan)", marginTop: 5 }} />}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{n.message}</div>
                </button>
              ))
            )}
          </div>

          <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px solid var(--border-color)", textAlign: "center" }}>
            <Link
              to={viewAllPath}
              onClick={() => setOpen(false)}
              style={{ fontSize: "0.85rem", color: "var(--cyan)", fontWeight: 600 }}
            >
              View All Notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
