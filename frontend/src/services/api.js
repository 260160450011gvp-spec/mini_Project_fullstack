import axios from "axios";

// One Axios instance for the whole app
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach the admin JWT (if logged in) to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("adminToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any Axios error into a friendly message for the UI
export const getErrorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.request) return "Cannot reach the server. Check that the backend is running.";
  return err.message || "Something went wrong";
};

export default api;
