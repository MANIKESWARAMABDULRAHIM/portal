import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Loader from "../components/common/Loader";
import PublicLayout from "../layouts/PublicLayout";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

import Home from "../pages/public/Home";
import About from "../pages/public/About";
import Services from "../pages/public/Services";
import Contact from "../pages/public/Contact";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import PendingApproval from "../pages/auth/PendingApproval";

const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
const ClientLayout = lazy(() => import("../layouts/ClientLayout"));

const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminAnalytics = lazy(() => import("../pages/admin/AdminAnalytics"));
const ManageClients = lazy(() => import("../pages/admin/ManageClients"));
const PendingApprovals = lazy(() => import("../pages/admin/PendingApprovals"));
const ClientDetails = lazy(() => import("../pages/admin/ClientDetails"));
const ManageProjects = lazy(() => import("../pages/admin/ManageProjects"));
const PendingProjects = lazy(() => import("../pages/admin/PendingProjects"));
const OngoingProjects = lazy(() => import("../pages/admin/OngoingProjects"));
const CompletedProjects = lazy(() => import("../pages/admin/CompletedProjects"));
const ProjectDetails = lazy(() => import("../pages/admin/ProjectDetails"));
const ManageAppointments = lazy(() => import("../pages/admin/ManageAppointments"));
const ManageNotifications = lazy(() => import("../pages/admin/ManageNotifications"));
const AdminSettings = lazy(() => import("../pages/admin/AdminSettings"));

const ClientDashboard = lazy(() => import("../pages/client/ClientDashboard"));
const MyProfile = lazy(() => import("../pages/client/MyProfile"));
const MyProjects = lazy(() => import("../pages/client/MyProjects"));
const ProjectTracking = lazy(() => import("../pages/client/ProjectTracking"));
const BookAppointment = lazy(() => import("../pages/client/BookAppointment"));
const MyAppointments = lazy(() => import("../pages/client/MyAppointments"));
const ClientNotifications = lazy(() => import("../pages/client/ClientNotifications"));

export default function AppRoutes() {
  return (
    <Suspense fallback={<Loader fullscreen message="Loading BIT-BREAK workspace..." />}>
      <Routes>
        {/* Public website & auth pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pending-approval" element={<PendingApproval />} />
        </Route>

        {/* Protected Admin Portal */}
        <Route element={<ProtectedRoute requireApproved />}>
          <Route element={<RoleRoute allowedRoles={["ADMIN"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="analytics" element={<AdminAnalytics />} />
              <Route path="clients" element={<ManageClients />} />
              <Route path="clients/pending" element={<PendingApprovals />} />
              <Route path="clients/:id" element={<ClientDetails />} />
              <Route path="projects" element={<ManageProjects />} />
              <Route path="projects/pending" element={<PendingProjects />} />
              <Route path="projects/ongoing" element={<OngoingProjects />} />
              <Route path="projects/completed" element={<CompletedProjects />} />
              <Route path="projects/:id" element={<ProjectDetails />} />
              <Route path="appointments" element={<ManageAppointments />} />
              <Route path="notifications" element={<ManageNotifications />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>
        </Route>

        {/* Protected Approved Client Portal */}
        <Route element={<ProtectedRoute requireApproved />}>
          <Route element={<RoleRoute allowedRoles={["CLIENT"]} />}>
            <Route path="/client" element={<ClientLayout />}>
              <Route index element={<Navigate to="/client/dashboard" replace />} />
              <Route path="dashboard" element={<ClientDashboard />} />
              <Route path="profile" element={<MyProfile />} />
              <Route path="projects" element={<MyProjects />} />
              <Route path="projects/:id" element={<ProjectTracking />} />
              <Route path="book-appointment" element={<BookAppointment />} />
              <Route path="appointments" element={<MyAppointments />} />
              <Route path="notifications" element={<ClientNotifications />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
