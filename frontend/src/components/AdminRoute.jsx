import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

// Protects admin pages: not logged in -> redirect to the admin login page
export default function AdminRoute({ children }) {
  const { admin, checking } = useAuth();
  const location = useLocation();

  if (checking) return <Loader text="Checking login..." />;
  if (!admin) return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  return children;
}
