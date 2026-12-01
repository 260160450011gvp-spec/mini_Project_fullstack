import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getBus } from "../services/busService";
import { createBooking, saveBookingId } from "../services/bookingService";
import { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate, formatPrice, formatTime, validators } from "../utils/helpers";

export default function PassengerDetails() {
  const { busId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  // Seats come from the URL (?seats=3,4) so a page refresh does not lose them
  const seats = (params.get("seats") || "").split(",").map(Number).filter(Boolean);

  const [bus, setBus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState({ passengerName: "", age: "", gender: "", email: "", mobile: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setBus(await getBus(busId));
      } catch (err) {
        setLoadError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [busId]);

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.passengerName.trim().length < 2) e.passengerName = "Enter the passenger's full name (at least 2 letters).";
    const age = Number(form.age);
    if (!form.age || !Number.isInteger(age) || age < 1 || age > 120) e.age = "Enter an age between 1 and 120.";
    if (!form.gender) e.gender = "Select a gender.";
    if (!validators.email(form.email.trim())) e.email = "Enter a valid email address.";
    if (!validators.mobile(form.mobile.trim())) e.mobile = "Enter a 10-digit mobile number starting with 6 to 9.";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    setBookingError("");
    try {
      const booking = await createBooking({
        busId, selectedSeats: seats,
        passengerName: form.passengerName.trim(), age: Number(form.age), gender: form.gender,
        email: form.email.trim(), mobile: form.mobile.trim(),
      });
      saveBookingId(booking.bookingId); // remember it for "My Bookings"
      toast.success("Booking confirmed!");
      navigate(`/booking/${booking.bookingId}`, { replace: true });
    } catch (err) {
      setBookingError(getErrorMessage(err));
      toast.error("Booking failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container page"><Loader text="Loading..." /></div>;
  if (loadError) return <div className="container page"><ErrorMessage message={loadError} /></div>;
  if (seats.length === 0) {
    return (
      <div className="container page">
        <p className="empty">No seats selected. <Link to={`/bus/${busId}/seats`} className="link">Choose seats</Link></p>
      </div>
    );
  }

  const field = (name, label, props = {}) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} value={form[name]} onChange={set} aria-invalid={Boolean(errors[name])} {...props} />
      {errors[name] && <span className="form-error">{errors[name]}</span>}
    </div>
  );

  return (
    <div className="container page">
      <Link to={`/bus/${busId}/seats`} className="link back">← Change seats</Link>
      <h1>Passenger details</h1>

      <div className="seat-layout-page">
        <form className="card form-card" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            {field("passengerName", "Full name", { autoComplete: "name" })}
            {field("age", "Age", { type: "number", min: 1, max: 120 })}
            <div className="field">
              <label htmlFor="gender">Gender</label>
              <select id="gender" name="gender" value={form.gender} onChange={set} aria-invalid={Boolean(errors.gender)}>
                <option value="">Select gender</option>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
              {errors.gender && <span className="form-error">{errors.gender}</span>}
            </div>
            {field("mobile", "Mobile number", { type: "tel", maxLength: 10, autoComplete: "tel" })}
            {field("email", "Email address", { type: "email", autoComplete: "email" })}
          </div>

          <p className="demo-note">This is a demo payment. No real money is charged and no card details are needed.</p>
          {bookingError && (
            <div className="error-box" role="alert">
              <p>{bookingError}</p>
              <Link to={`/bus/${busId}/seats`} className="btn btn-outline">Choose seats again</Link>
            </div>
          )}
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? "Confirming..." : `Confirm booking · ${formatPrice(bus.price * seats.length)}`}
          </button>
        </form>

        <aside className="summary">
          <h2>{bus.busName}</h2>
          <p className="muted">{bus.operatorName} · {bus.busType}</p>
          <dl>
            <dt>Route</dt><dd>{bus.source} to {bus.destination}</dd>
            <dt>Date</dt><dd>{formatDate(bus.journeyDate)}</dd>
            <dt>Departs</dt><dd>{formatTime(bus.departureTime)}</dd>
            <dt>Arrives</dt><dd>{formatTime(bus.arrivalTime)}</dd>
            <dt>Seats</dt><dd>{seats.join(", ")}</dd>
          </dl>
          <hr />
          <p className="total">Total <strong>{formatPrice(bus.price * seats.length)}</strong></p>
        </aside>
      </div>
    </div>
  );
}
