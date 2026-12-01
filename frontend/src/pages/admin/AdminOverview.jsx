import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import { getBuses } from "../../services/busService";
import { getAllBookings } from "../../services/bookingService";
import { getErrorMessage } from "../../services/api";
import { formatPrice, formatDateTime } from "../../utils/helpers";

export default function AdminOverview() {
  const [buses, setBuses] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [b, bk] = await Promise.all([getBuses(), getAllBookings()]);
      setBuses(b);
      setBookings(bk);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <Loader text="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  // Cancelled bookings do not count towards passengers or revenue
  const active = bookings.filter((b) => b.bookingStatus !== "Cancelled");
  const revenue = active.reduce((sum, b) => sum + b.totalAmount, 0);
  const passengers = active.reduce((sum, b) => sum + b.selectedSeats.length, 0);

  // Revenue per route for the simple bar chart
  const byRoute = {};
  active.forEach((b) => {
    const key = `${b.source} to ${b.destination}`;
    byRoute[key] = (byRoute[key] || 0) + b.totalAmount;
  });
  const routes = Object.entries(byRoute).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxRoute = routes.length ? routes[0][1] : 1;

  const stats = [
    { label: "Total buses", value: buses.length },
    { label: "Total bookings", value: bookings.length },
    { label: "Passengers (seats booked)", value: passengers },
    { label: "Revenue", value: formatPrice(revenue) },
  ];

  return (
    <>
      <h1>Overview</h1>
      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className="stat">
            <span className="muted">{s.label}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>

      <div className="admin-two">
        <section className="card">
          <h2>Revenue by route</h2>
          {routes.length === 0 && <p className="empty">No paid bookings yet.</p>}
          {routes.map(([name, amount]) => (
            <div key={name} className="bar-row">
              <span>{name}</span>
              <div className="bar"><i style={{ width: `${(amount / maxRoute) * 100}%` }} /></div>
              <strong>{formatPrice(amount)}</strong>
            </div>
          ))}
        </section>

        <section className="card">
          <div className="section-head"><h2>Recent bookings</h2><Link to="/admin/bookings" className="link">View all</Link></div>
          {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
          {bookings.slice(0, 5).map((b) => (
            <div key={b._id} className="recent-row">
              <div><strong>{b.bookingId}</strong><span className="muted small">{b.passengerName} · {formatDateTime(b.createdAt)}</span></div>
              <span className={`badge badge-${b.bookingStatus.toLowerCase()}`}>{b.bookingStatus}</span>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
