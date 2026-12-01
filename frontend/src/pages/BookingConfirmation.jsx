import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getBooking, saveBookingId } from "../services/bookingService";
import { getErrorMessage } from "../services/api";
import { calcDuration, formatDate, formatDateTime, formatPrice, formatTime } from "../utils/helpers";

// Shows the ticket. Also used as the "View booking details" page.
export default function BookingConfirmation() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getBooking(bookingId);
      saveBookingId(data.bookingId);
      setBooking(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [bookingId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <div className="container page"><Loader text="Loading your ticket..." /></div>;
  if (error) return <div className="container page"><ErrorMessage message={error} onRetry={load} /></div>;

  const b = booking;
  const confirmed = b.bookingStatus === "Confirmed";

  return (
    <div className="container page ticket-page">
      <div className="no-print">
        <h1>{confirmed ? "Your booking is confirmed" : `Booking ${b.bookingStatus.toLowerCase()}`}</h1>
        <p className="muted">Keep your booking ID handy. You can look it up anytime under My Bookings.</p>
      </div>

      <article className="ticket">
        <header className="ticket-head">
          <div>
            <span className="small">Booking ID</span>
            <strong className="ticket-id">{b.bookingId}</strong>
          </div>
          <span className={`badge badge-${b.bookingStatus.toLowerCase()}`}>{b.bookingStatus}</span>
        </header>

        <div className="ticket-route">
          <div><strong>{b.source}</strong><span>{formatTime(b.departureTime)}</span></div>
          <div className="ticket-line"><span>{calcDuration(b.departureTime, b.arrivalTime)}</span></div>
          <div className="right"><strong>{b.destination}</strong><span>{formatTime(b.arrivalTime)}</span></div>
        </div>

        <dl className="ticket-grid">
          <div><dt>Journey date</dt><dd>{formatDate(b.journeyDate)}</dd></div>
          <div><dt>Bus</dt><dd>{b.busName} ({b.busType})</dd></div>
          <div><dt>Operator</dt><dd>{b.operatorName}</dd></div>
          <div><dt>Seat numbers</dt><dd>{b.selectedSeats.join(", ")}</dd></div>
          <div><dt>Passenger</dt><dd>{b.passengerName}, {b.age}, {b.gender}</dd></div>
          <div><dt>Mobile</dt><dd>{b.mobile}</dd></div>
          <div><dt>Email</dt><dd>{b.email}</dd></div>
          <div><dt>Booked on</dt><dd>{formatDateTime(b.createdAt)}</dd></div>
          <div><dt>Payment</dt><dd>{b.paymentStatus}</dd></div>
          <div><dt>Total amount</dt><dd className="amount">{formatPrice(b.totalAmount)}</dd></div>
        </dl>
      </article>

      <div className="ticket-actions no-print">
        <button className="btn btn-primary" onClick={() => window.print()}>Print ticket</button>
        <Link to="/my-bookings" className="btn btn-outline">My bookings</Link>
        <Link to="/search" className="btn btn-outline">Book another bus</Link>
      </div>
    </div>
  );
}
