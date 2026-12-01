import api from "./api";

export const getBuses = async (params = {}) => (await api.get("/buses", { params })).data.data;
export const getBus = async (id) => (await api.get(`/buses/${id}`)).data.data;
export const createBus = async (bus) => (await api.post("/buses", bus)).data.data;
export const updateBus = async (id, bus) => (await api.put(`/buses/${id}`, bus)).data.data;
export const deleteBus = async (id) => (await api.delete(`/buses/${id}`)).data;
