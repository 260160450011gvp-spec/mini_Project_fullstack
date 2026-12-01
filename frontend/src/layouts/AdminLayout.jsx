import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { BRAND } from "../utils/helpers";

// Sidebar layout for the admin dashboard
export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.info("Logged out");
    navigate("/admin/login");
  };

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link to="/" className="logo"><span className="logo-mark" aria-hidden="true" />{BRAND}</Link>
        <p className="admin-who">Signed in as<br /><strong>{admin?.name}</strong></p>
        <nav>
          <NavLink to="/admin" end>Overview</NavLink>
          <NavLink to="/admin/buses">Manage buses</NavLink>
          <NavLink to="/admin/bookings">Manage bookings</NavLink>
          <Link to="/">View website</Link>
        </nav>
        <button className="btn btn-outline-light" onClick={handleLogout}>Log out</button>
      </aside>
      <section className="admin-main"><Outlet /></section>
    </div>
  );
}
