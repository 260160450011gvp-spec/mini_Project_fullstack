import api from "./api";

const KEY = "myBookingIds"; // booking IDs created in this browser (passengers have no accounts)

export const getSavedBookingIds = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export const saveBookingId = (id) => {
  const ids = getSavedBookingIds();
  if (!ids.includes(id)) localStorage.setItem(KEY, JSON.stringify([id, ...ids]));
};

export const createBooking = async (payload) => (await api.post("/bookings", payload)).data.data;
export const getBooking = async (id) => (await api.get(`/bookings/${id}`)).data.data;
export const getBookingsByIds = async (ids) => (await api.get("/bookings", { params: { ids: ids.join(",") } })).data.data;
export const getAllBookings = async () => (await api.get("/bookings")).data.data; // admin only
export const cancelBooking = async (id) => (await api.delete(`/bookings/${id}`)).data.data;
export const updateBookingStatus = async (id, bookingStatus) => (await api.put(`/bookings/${id}`, { bookingStatus })).data.data;
