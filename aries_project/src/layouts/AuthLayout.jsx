// Suppose our login and registration pages have a common background design.
// Instead of repeating that design, we create:
// AuthLayout.jsx

// Similarly, all dashboard pages can share a common sidebar and navigation structure through:
// DashboardLayout.jsx

import { Outlet } from "react-router-dom";
import "./AuthLayout.css";

const AuthLayout = () => {
  return (
    <div className="auth-container">
      {/* Left Branding Section */}

      <div className="auth-branding">
        <div className="brand-content">
          <h1>ARIES</h1>

          <h2>Aryabhatta Research Institute of Observational Sciences</h2>

          <p>
            Exploring the Universe through Scientific Research and Observation.
          </p>
        </div>
      </div>

      {/* Right Authentication Section */}

      <div className="auth-form-section">
        {/* Outlet: Displays Login or Register depending on the current URL. */}
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;

/*

          USER
            |
            |
       LOGIN PAGE
            |
            |
     Enter Credentials
            |
            |
       React Frontend
            |
            |
       authService.js
            |
            |
       FastAPI Backend
            |
            |
     Validate Credentials
            |
            |
       Generate Tokens
            |
            |
       Return User Data
            |
            |
      AuthContext
            |
            |
      Check User Role
            |
      ┌─────┼────────┐
      |     |        |
    ADMIN SUPERVISOR VIEWER
      |     |        |
      ▼     ▼        ▼
   Admin  Supervisor Viewer
 Dashboard Dashboard Dashboard

*/

/*

For security, we will eventually use:
- Access tokens for authenticated requests.
- Secure, HttpOnly cookies for refresh tokens.
- Backend-side role and permission verification.
- Protected frontend routes.
We will implement these when connecting the backend.

*/
