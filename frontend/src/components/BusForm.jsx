import { useState } from "react";
import { BUS_TYPES, CITIES } from "../utils/helpers";
import { createBus, updateBus } from "../services/busService";
import { getErrorMessage } from "../services/api";

const empty = {
  busName: "", operatorName: "", busNumber: "", busType: "AC Seater", source: "", destination: "",
  journeyDate: "", departureTime: "", arrivalTime: "", price: "", totalSeats: 40, amenities: "",
};

// Modal form used by the admin to add or edit a bus
export default function BusForm({ bus, onClose, onSaved }) {
  const editing = Boolean(bus);
  const [form, setForm] = useState(
    editing ? { ...bus, journeyDate: bus.journeyDate.slice(0, 10), amenities: (bus.amenities || []).join(", ") } : empty
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState("");

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    ["busName", "operatorName", "busNumber", "source", "destination", "journeyDate", "departureTime", "arrivalTime"].forEach((k) => {
      if (!String(form[k]).trim()) e[k] = "Required";
    });
    if (form.source && form.destination && form.source.trim().toLowerCase() === form.destination.trim().toLowerCase())
      e.destination = "Must differ from source";
    if (!(Number(form.price) >= 1)) e.price = "Enter a price of at least 1";
    const seats = Number(form.totalSeats);
    if (!Number.isInteger(seats) || seats < 1 || seats > 60) e.totalSeats = "Enter 1 to 60 seats";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    setServerError("");
    const payload = { ...form, price: Number(form.price), totalSeats: Number(form.totalSeats) };
    try {
      const saved = editing ? await updateBus(bus._id, payload) : await createBus(payload);
      onSaved(saved, editing);
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const input = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} value={form[name]} onChange={set} {...props} />
      {errors[name] && <span className="form-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={editing ? "Edit bus" : "Add bus"}>
      <form className="modal" onSubmit={submit} noValidate>
        <h2>{editing ? "Edit bus" : "Add a bus"}</h2>
        <div className="form-grid">
          {input("busName", "Bus name")}
          {input("operatorName", "Operator name")}
          {input("busNumber", "Bus number", { placeholder: "GJ01AB1234" })}
          <div className="field">
            <label htmlFor="busType">Bus type</label>
            <select id="busType" name="busType" value={form.busType} onChange={set}>
              {BUS_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          {input("source", "From", { list: "admin-cities" })}
          {input("destination", "To", { list: "admin-cities" })}
          {input("journeyDate", "Journey date", { type: "date" })}
          {input("price", "Price per seat (₹)", { type: "number", min: 1 })}
          {input("departureTime", "Departure time", { type: "time" })}
          {input("arrivalTime", "Arrival time", { type: "time" })}
          {input("totalSeats", "Total seats", { type: "number", min: 1, max: 60 })}
          {input("amenities", "Amenities (comma separated)", { placeholder: "WiFi, Blanket" })}
        </div>
        <datalist id="admin-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
        {serverError && <p className="form-error" role="alert">{serverError}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Add bus"}</button>
        </div>
      </form>
    </div>
  );
}
