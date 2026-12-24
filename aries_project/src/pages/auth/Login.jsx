import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import AuthInput from "../../components/auth/AuthInput";
import { useAuth } from "../../context/AuthContext";

import "./AuthForms.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const successMessage = location.state?.message;

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    // One more important detail: If the same property appears twice, the later value overwrites the earlier value.
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
      general: "",
    }));
  };

  // Validate login form
  const validateForm = () => {
    const newErrors = {};

    const email = formData.email.trim();

    if (!email) {
      newErrors.email = "Email is required";
    } else if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      newErrors.email = "Enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Handle login submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const user = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      // Safety check
      if (!user || !user.role) {
        setErrors({
          general:
            "User information or role was not received. Please try again.",
        });
        return;
      }

      // Role-based redirection
      switch (user.role) {
        case "observer":
          navigate("/observer/dashboard", { replace: true });
          break;

        case "supervisor":
          navigate("/supervisor/dashboard", { replace: true });
          break;

        case "viewer":
          navigate("/viewer/dashboard", { replace: true });
          break;

        default:
          setErrors({
            general:
              "Your account has an unrecognized role. Please contact the administrator.",
          });
      }
    } catch (error) {
      console.error("Login error:", error);

      setErrors({
        general: error.message || "Login failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-heading">
        <h2>Welcome Back</h2>
        <p>Login to access the ARIES Observatory Portal.</p>
      </div>

      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <form onSubmit={handleSubmit}>
        <AuthInput
          label="Email Address"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          required
          autoComplete="email"
        />

        <AuthInput
          label="Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          required
          autoComplete="current-password"
        />

        {errors.general && <div className="input-error">{errors.general}</div>}

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? "Signing In..." : "Login"}
        </button>
      </form>

      <div className="auth-switch">
        Don't have an account? <Link to="/register">Register</Link>
      </div>
    </div>
  );
};

export default Login;
