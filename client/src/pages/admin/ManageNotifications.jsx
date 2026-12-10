import { useEffect, useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import notificationService from "../../services/notificationService";
import { extractApiError } from "../../services/api";
import Loader from "../../components/common/Loader";
import StatusBadge from "../../components/common/StatusBadge";

export default function ManageNotifications() {
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const res = await notificationService.listNotifications({ limit: 50 });
      setItems(res.items);
      setUnreadCount(res.unreadCount);
      setError("");
    } catch (err) {
      setError(extractApiError(err, "Unable to load notifications."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    notificationService
      .listNotifications({ limit: 50 })
      .then((res) => {
        if (active) {
          setItems(res.items);
          setUnreadCount(res.unreadCount);
        }
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load notifications."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = filter === "UNREAD" ? items.filter((i) => !i.is_read) : items;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div className="page-header-row" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Admin Notifications</h1>
          <p>Operational alerts for client registrations, project updates, and appointment requests.</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={async () => {
              await notificationService.markAllAsRead();
              await load();
            }}
          >
            <CheckCheck size={15} />
            Mark All as Read ({unreadCount})
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="glass-card" style={{ padding: 22 }}>
        <div className="filter-toolbar">
          <div className="tab-pills">
            <button type="button" className={`tab-pill${filter === "ALL" ? " active" : ""}`} onClick={() => setFilter("ALL")}>
              All ({items.length})
            </button>
            <button type="button" className={`tab-pill${filter === "UNREAD" ? " active" : ""}`} onClick={() => setFilter("UNREAD")}>
              Unread ({unreadCount})
            </button>
          </div>
        </div>

        {loading ? (
          <Loader message="Loading notifications..." />
        ) : visible.length === 0 ? (
          <p style={{ textAlign: "center", padding: "28px 12px" }}>No notifications to display.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {visible.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  background: n.is_read ? "rgba(8, 9, 20, 0.52)" : "rgba(139, 92, 246, 0.12)",
                  border: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 14,
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <Bell size={18} color={n.is_read ? "#767a98" : "#22d3ee"} style={{ marginTop: 3 }} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                      <strong style={{ color: "var(--text-primary)" }}>{n.title}</strong>
                      <StatusBadge status={n.notification_type} />
                    </div>
                    <p style={{ fontSize: "0.9rem" }}>{n.message}</p>
                    <span style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                      {String(n.created_at).slice(0, 16).replace("T", " ")}
                    </span>
                  </div>
                </div>
                {!n.is_read && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={async () => {
                      await notificationService.markAsRead(n.id);
                      await load();
                    }}
                  >
                    <Check size={14} />
                    Mark Read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
