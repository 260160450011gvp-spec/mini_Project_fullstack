import api from "./api";

export const loginAdmin = async (email, password) => (await api.post("/auth/login", { email, password })).data.data;
export const getAdminProfile = async () => (await api.get("/auth/me")).data.data;
