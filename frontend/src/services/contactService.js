import api from "./api";

export const sendContact = async (form) => (await api.post("/contact", form)).data;
