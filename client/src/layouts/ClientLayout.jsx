import {
  Bell,
  CalendarDays,
  CalendarPlus,
  FolderKanban,
  LayoutDashboard,
  UserCog,
} from "lucide-react";
import PortalLayout from "./PortalLayout";

const CLIENT_NAV_SECTIONS = [
  {
    label: "Workspace",
    items: [
      { to: "/client/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/client/projects", label: "My Projects", icon: FolderKanban },
      { to: "/client/profile", label: "My Profile", icon: UserCog },
    ],
  },
  {
    label: "Consultations & Alerts",
    items: [
      { to: "/client/book-appointment", label: "Book Appointment", icon: CalendarPlus },
      { to: "/client/appointments", label: "My Appointments", icon: CalendarDays },
      { to: "/client/notifications", label: "Notifications", icon: Bell },
    ],
  },
];

export default function ClientLayout() {
  return (
    <PortalLayout
      navSections={CLIENT_NAV_SECTIONS}
      portalLabel="CLIENT"
      notificationsPath="/client/notifications"
      profilePath="/client/profile"
      searchPlaceholder="Search your projects..."
      onQuickSearchPath="/client/projects"
    />
  );
}
