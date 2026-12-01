// Small reusable helpers used across pages

export const CITIES = ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Mumbai", "Pune", "Delhi", "Jaipur", "Udaipur"];
export const BUS_TYPES = ["AC Sleeper", "Non-AC Sleeper", "AC Seater", "Non-AC Seater"];

// Today's date as YYYY-MM-DD in the user's local time (for <input type="date"> min/default)
export const todayString = () => new Date().toLocaleDateString("en-CA");

// Journey dates are stored as UTC midnight, so we format them in UTC to avoid a one-day shift
export const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export const formatDateTime = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export const formatPrice = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

// "21:00" -> "9:00 PM"
export const formatTime = (t) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};

const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

// Journey duration from departure and arrival time (arrival earlier than departure = next day)
export const calcDuration = (dep, arr) => {
  const mins = (toMinutes(arr) - toMinutes(dep) + 1440) % 1440;
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, "0")}m`;
};

export const isNextDay = (dep, arr) => toMinutes(arr) < toMinutes(dep);

// Departure time bucket used by the filter
export const timeSlot = (t) => {
  const h = Number(t.split(":")[0]);
  if (h < 6) return "Night";
  if (h < 12) return "Morning";
  if (h < 18) return "Afternoon";
  return "Evening";
};

export const validators = {
  email: (v) => /^\S+@\S+\.\S+$/.test(v),
  mobile: (v) => /^[6-9]\d{9}$/.test(v),
};
export const BRAND = "BusGo";
