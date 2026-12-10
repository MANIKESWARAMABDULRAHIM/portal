import { Navigate, Outlet, useLocation } from "react-router-dom";
import Loader from "../components/common/Loader";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ requireApproved = true }) {
  const { user, loading, isApproved } = useAuth();
  const location = useLocation();

  if (loading) {
    return <Loader fullscreen message="Verifying secure session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireApproved && user.role === "CLIENT" && !isApproved) {
    return <Navigate to="/pending-approval" replace />;
  }

  return <Outlet />;
}
