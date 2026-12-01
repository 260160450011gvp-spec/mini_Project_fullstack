import { createContext, useContext, useEffect, useState } from "react";
import { getAdminProfile, loginAdmin } from "../services/authService";

const AuthContext = createContext(null);

// Keeps the logged-in admin in one place so every component can read it
export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true); // true while we verify a saved token

  // On first load: if a token is saved, ask the backend whether it is still valid
  useEffect(() => {
    const verify = async () => {
      if (!localStorage.getItem("adminToken")) return setChecking(false);
      try {
        setAdmin(await getAdminProfile());
      } catch {
        localStorage.removeItem("adminToken"); // expired or invalid
      } finally {
        setChecking(false);
      }
    };
    verify();
  }, []);

  const login = async (email, password) => {
    const data = await loginAdmin(email, password);
    localStorage.setItem("adminToken", data.token);
    setAdmin({ _id: data._id, name: data.name, email: data.email });
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    setAdmin(null);
  };

  return <AuthContext.Provider value={{ admin, checking, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
