import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  FolderKanban,
  LayoutDashboard,
  PlayCircle,
  Settings,
  UserCheck,
  Users,
} from "lucide-react";
import PortalLayout from "./PortalLayout";
import notificationService from "../services/notificationService";
import dashboardService from "../services/dashboardService";

export default function AdminLayout() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingClientsCount, setPendingClientsCount] = useState(0);

  useEffect(() => {
    let active = true;
    const syncBadges = async () => {
      try {
        const [notifRes, dashRes] = await Promise.all([
          notificationService.listNotifications({ limit: 1 }),
          dashboardService.getAdminOverview(),
        ]);
        if (!active) return;
        setUnreadCount(notifRes?.unreadCount || 0);
        setPendingClientsCount(dashRes?.stats?.pendingClients || 0);
      } catch {
        // non-blocking badge sync
      }
    };

    syncBadges();
    const timer = setInterval(syncBadges, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const navSections = useMemo(
    () => [
      {
        label: "Command",
        items: [
          { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
          { to: "/admin/analytics", label: "Analytics", icon: BarChart3, end: true },
        ],
      },
      {
        label: "Clients & Projects",
        items: [
          { to: "/admin/clients", label: "Manage Clients", icon: Users, end: true },
          {
            to: "/admin/clients/pending",
            label: "Pending Approvals",
            icon: UserCheck,
            end: true,
            badge: pendingClientsCount,
          },
          { to: "/admin/projects", label: "All Projects", icon: FolderKanban, end: true },
          { to: "/admin/projects/pending", label: "Pending Projects", icon: Clock, end: true },
          { to: "/admin/projects/ongoing", label: "Ongoing Projects", icon: PlayCircle, end: true },
          { to: "/admin/projects/completed", label: "Completed Projects", icon: CheckCircle2, end: true },
        ],
      },
      {
        label: "Schedule & System",
        items: [
          { to: "/admin/appointments", label: "Manage Appointments", icon: CalendarClock, end: true },
          {
            to: "/admin/notifications",
            label: "Notifications",
            icon: Bell,
            end: true,
            badge: unreadCount,
          },
          { to: "/admin/settings", label: "Settings", icon: Settings, end: true },
        ],
      },
    ],
    [pendingClientsCount, unreadCount]
  );

  return (
    <PortalLayout
      navSections={navSections}
      portalLabel="ADMIN"
      notificationsPath="/admin/notifications"
      profilePath="/admin/settings"
      searchPlaceholder="Search projects, clients, or press Enter..."
      onQuickSearchPath="/admin/projects"
    />
  );
}
