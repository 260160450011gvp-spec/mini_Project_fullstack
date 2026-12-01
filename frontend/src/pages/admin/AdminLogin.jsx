import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getErrorMessage } from "../../services/api";
import { BRAND, validators } from "../../utils/helpers";

export default function AdminLogin() {
  const { admin, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (admin) return <Navigate to="/admin" replace />; // already logged in

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validators.email(form.email.trim())) return setError("Enter a valid email address.");
    if (!form.password) return setError("Enter your password.");
    setError("");
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      toast.success("Welcome back");
      navigate(location.state?.from || "/admin", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit} noValidate>
        <Link to="/" className="logo dark"><span className="logo-mark" aria-hidden="true" />{BRAND}</Link>
        <h1>Admin login</h1>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="username" />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" />
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn-primary btn-block" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        <p className="muted small">Development admin is created by <code>npm run seed</code> using the values in your backend .env file.</p>
      </form>
    </div>
  );
}
