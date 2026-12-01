import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { cancelBooking, getBooking, getBookingsByIds, getSavedBookingIds, saveBookingId } from "../services/bookingService";
import { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate, formatPrice, formatTime } from "../utils/helpers";

export default function MyBookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchId, setSearchId] = useState("");
  const [searching, setSearching] = useState(false);
  const [cancellingId, setCancellingId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const ids = getSavedBookingIds();
      setBookings(ids.length ? await getBookingsByIds(ids) : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // Look up a booking by its ID (works even for bookings made on another device)
  const handleSearch = async (e) => {
    e.preventDefault();
    const id = searchId.trim().toUpperCase();
    if (!id) return toast.error("Enter a booking ID, for example BTB-20261201-482139");
    setSearching(true);
    try {
      const found = await getBooking(id);
      saveBookingId(found.bookingId);
      setBookings((list) => (list.some((b) => b._id === found._id) ? list : [found, ...list]));
      setSearchId("");
      toast.success(`Found booking ${found.bookingId}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSearching(false);
    }
  };

  const handleCancel = async (b) => {
    if (!window.confirm(`Cancel booking ${b.bookingId}? Your seats will be released.`)) return;
    setCancellingId(b._id);
    try {
      const updated = await cancelBooking(b._id);
      setBookings((list) => list.map((x) => (x._id === updated._id ? updated : x)));
      toast.success("Booking cancelled");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCancellingId("");
    }
  };

  return (
    <div className="container page">
      <h1>My bookings</h1>

      <form className="inline-search" onSubmit={handleSearch}>
        <label htmlFor="bid" className="sr-only">Booking ID</label>
        <input id="bid" value={searchId} onChange={(e) => setSearchId(e.target.value)} placeholder="Find a booking by ID, e.g. BTB-20261201-482139" />
        <button className="btn btn-primary" disabled={searching}>{searching ? "Searching..." : "Find booking"}</button>
      </form>

      {loading && <Loader text="Loading your bookings..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}

      {!loading && !error && bookings.length === 0 && (
        <p className="empty">You have no bookings in this browser yet. <Link to="/search" className="link">Search for a bus</Link> or find a booking by its ID above.</p>
      )}

      <div className="booking-list">
        {bookings.map((b) => (
          <article key={b._id} className="booking-row">
            <div>
              <p className="small muted">{b.bookingId}</p>
              <h3>{b.source} to {b.destination}</h3>
              <p className="muted">{b.busName} · {formatDate(b.journeyDate)} · {formatTime(b.departureTime)}</p>
              <p className="muted">Seats {b.selectedSeats.join(", ")} · {b.passengerName} · {formatPrice(b.totalAmount)}</p>
            </div>
            <div className="booking-side">
              <span className={`badge badge-${b.bookingStatus.toLowerCase()}`}>{b.bookingStatus}</span>
              <div className="row-actions">
                <Link to={`/booking/${b.bookingId}`} className="btn btn-sm btn-outline">View ticket</Link>
                {b.bookingStatus === "Confirmed" && (
                  <button className="btn btn-sm btn-danger" onClick={() => handleCancel(b)} disabled={cancellingId === b._id}>
                    {cancellingId === b._id ? "Cancelling..." : "Cancel booking"}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
