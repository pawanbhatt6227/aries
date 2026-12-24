// Instead of creating separate input components for email, password and full name, we reuse the same component.
// This is called component reusability in React.

import "./AuthInput.css";

const AuthInput = ({
  label,
  type = "text",
  placeholder,
  name,
  value,
  onChange,
  error,
  required = true,
  maxLength,
  autoComplete,
}) => {
  return (
    <div className="auth-input-group">
      <label htmlFor={name}>{label}</label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        maxLength={maxLength}
        autoComplete={autoComplete}
      />

      {error && <span className="input-error">{error}</span>}
    </div>
  );
};

export default AuthInput;
