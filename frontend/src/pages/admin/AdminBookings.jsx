import { useEffect, useState } from "react";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { getAllBookings, updateBookingStatus } from "../../services/bookingService";
import { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { formatDate, formatPrice } from "../../utils/helpers";

export default function AdminBookings() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setBookings(await getAllBookings());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const changeStatus = async (b, status) => {
    if (status === "Cancelled" && !window.confirm(`Cancel ${b.bookingId}? Its seats will be released and this cannot be undone.`)) return;
    setUpdatingId(b._id);
    try {
      const updated = await updateBookingStatus(b._id, status);
      setBookings((list) => list.map((x) => (x._id === updated._id ? updated : x)));
      toast.success(`${b.bookingId} is now ${status}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUpdatingId("");
    }
  };

  const q = query.trim().toLowerCase();
  const shown = bookings.filter(
    (b) => !q || `${b.bookingId} ${b.passengerName} ${b.mobile} ${b.email} ${b.source} ${b.destination}`.toLowerCase().includes(q)
  );

  return (
    <>
      <h1>Manage bookings</h1>
      <input className="admin-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by booking ID, passenger, mobile, email or city" aria-label="Search bookings" />

      {loading && <Loader text="Loading bookings..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {!loading && !error && shown.length === 0 && <p className="empty">No bookings found.</p>}

      {shown.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Booking</th><th>Passenger</th><th>Journey</th><th>Seats</th><th>Amount</th><th>Status</th></tr>
            </thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b._id}>
                  <td><strong>{b.bookingId}</strong></td>
                  <td>{b.passengerName}, {b.age}, {b.gender}<br /><span className="muted small">{b.mobile} · {b.email}</span></td>
                  <td>{b.source} to {b.destination}<br /><span className="muted small">{b.busName} · {formatDate(b.journeyDate)}</span></td>
                  <td>{b.selectedSeats.join(", ")}</td>
                  <td>{formatPrice(b.totalAmount)}</td>
                  <td>
                    {b.bookingStatus === "Cancelled" ? (
                      <span className="badge badge-cancelled">Cancelled</span>
                    ) : (
                      <select value={b.bookingStatus} disabled={updatingId === b._id} onChange={(e) => changeStatus(b, e.target.value)} aria-label={`Status for ${b.bookingId}`}>
                        <option>Confirmed</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
