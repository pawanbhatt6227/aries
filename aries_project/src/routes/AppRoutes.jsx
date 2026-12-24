import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";

import SuperDash from "../pages/dashboard/SuperDash.jsx";
import ObserverDash from "../pages/dashboard/ObserverDash.jsx";
import ViewerDash from "../pages/dashboard/ViewerDash.jsx";

import AuthLayout from "../layouts/AuthLayout.jsx";

import { AuthProvider } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout.jsx";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Authentication Routes */}

          <Route element={<AuthLayout />}>
            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />

            <Route path="/register" element={<Register />} />
          </Route>

          {/* Viewer Dashboard */}

          <Route element={<ProtectedRoute requiredRole="viewer" />}>
            <Route path="/viewer/dashboard" element={<ViewerDash />} />
          </Route>

          {/* Observer Dashboard */}

          <Route element={<ProtectedRoute requiredRole="observer" />}>
            <Route path="/observer/dashboard" element={<ObserverDash />} />
          </Route>

          {/* Supervisor Dashboard */}

          <Route element={<ProtectedRoute requiredRole="supervisor" />}>
            <Route path="/supervisor/dashboard" element={<SuperDash />} />
          </Route>

          {/* Unauthorized Page */}

          <Route path="/unauthorized" element={<div>Access Denied</div>} />

          <Route path="/dashboard" element={<DashboardLayout />} />

          {/* Unknown Routes */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRoutes;
