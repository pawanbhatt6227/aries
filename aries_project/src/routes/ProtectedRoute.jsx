import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import { hasMinimumRole } from "../utils/roleHierarchy";

const ProtectedRoute = ({ requiredRole }) => {
  const { user, loading } = useAuth();

  const location = useLocation();

  // Authentication restoration in progress.
  if (loading) {
    return <div>Loading...</div>;
  }

  // User is not authenticated.
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // Check minimum role.
  if (requiredRole && !hasMinimumRole(user.role, requiredRole)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
