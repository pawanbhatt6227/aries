import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import AuthInput from "../../components/auth/AuthInput";
import { useAuth } from "../../context/AuthContext";

import "./AuthForms.css";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    password_recheck: "",
  });

  const [errors, setErrors] = useState({});

  const [loading, setLoading] = useState(false);

  // HANDLE INPUT CHANGES
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // VALIDATE REGISTRATION FORM
  function validateForm() {
    const newErrors = {};

    // FULL NAME VALIDATION

    const fullName = formData.full_name.trim();

    if (!fullName) {
      newErrors.full_name = "Full name is required";
    } else if (fullName.length < 3) {
      newErrors.full_name = "Name must contain at least 3 characters";
    } else if (fullName.length > 100) {
      newErrors.full_name = "Name cannot exceed 100 characters";
    } else if (/^\d+$/.test(fullName)) {
      newErrors.full_name = "Name cannot contain only numbers";
    }

    // EMAIL VALIDATION

    const email = formData.email.trim();

    if (!email) {
      newErrors.email = "Email is required";
    } else if (email.length > 254) {
      newErrors.email = "Email cannot exceed 254 characters";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address";
    }

    // PASSWORD VALIDATION

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8 || formData.password.length > 128) {
      newErrors.password = "Password must contain 8–128 characters";
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = "Password must contain an uppercase letter";
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = "Password must contain a lowercase letter";
    } else if (!/\d/.test(formData.password)) {
      newErrors.password = "Password must contain a number";
    }

    // CONFIRM PASSWORD VALIDATION

    if (!formData.password_recheck) {
      newErrors.password_recheck = "Please confirm your password";
    } else if (formData.password !== formData.password_recheck) {
      newErrors.password_recheck = "Passwords do not match";
    }

    return newErrors;
  }

  // HANDLE REGISTRATION SUBMISSION

  async function handleSubmit(e) {
    e.preventDefault();

    const validationErrors = validateForm();

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      // SEND DATA TO FASTAPI THROUGH AUTHCONTEXT

      await register({
        full_name: formData.full_name.trim(),

        email: formData.email.trim(),

        password: formData.password,

        password_recheck: formData.password_recheck,
      });

      // REGISTRATION SUCCESSFUL

      navigate("/login", {
        replace: true,

        state: {
          message: "Registration successful! Please login.",
        },
      });
    } catch (error) {
      setErrors({
        general: error.message || "Registration failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card">
      <div className="auth-heading">
        <h2>Create Your Account</h2>

        <p>Register to access the ARIES Observatory Portal</p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* FULL NAME */}

        <AuthInput
          label="Full Name"
          name="full_name"
          type="text"
          placeholder="Enter your full name"
          value={formData.full_name}
          onChange={handleChange}
          error={errors.full_name}
          maxLength={100}
          autoComplete="name"
        />

        {/* EMAIL */}

        <AuthInput
          label="Email Address"
          name="email"
          type="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
          error={errors.email}
          maxLength={254}
          autoComplete="email"
        />

        {/* PASSWORD */}

        <AuthInput
          label="Password"
          name="password"
          type="password"
          placeholder="Create a password"
          value={formData.password}
          onChange={handleChange}
          error={errors.password}
          maxLength={128}
          autoComplete="new-password"
        />

        {/* CONFIRM PASSWORD */}

        <AuthInput
          label="Confirm Password"
          name="password_recheck"
          type="password"
          placeholder="Re-enter your password"
          value={formData.password_recheck}
          onChange={handleChange}
          error={errors.password_recheck}
          maxLength={128}
          autoComplete="new-password"
        />

        {/* GENERAL BACKEND ERROR */}

        {errors.general && <p className="input-error">{errors.general}</p>}

        {/* REGISTER BUTTON */}

        <button type="submit" className="auth-submit-btn" disabled={loading}>
          {loading ? "Creating Account..." : "Create Account"}
        </button>
      </form>

      {/* LOGIN NAVIGATION */}

      <div className="auth-switch">
        Already have an account?
        <Link to="/login">Login</Link>
      </div>
    </div>
  );
};

export default Register;
