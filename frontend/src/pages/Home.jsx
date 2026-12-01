import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SearchForm from "../components/SearchForm";
import BusCard from "../components/BusCard";
import BusIllustration from "../components/BusIllustration";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getBuses } from "../services/busService";
import { getErrorMessage } from "../services/api";
import { todayString } from "../utils/helpers";

const POPULAR = [
  { from: "Ahmedabad", to: "Mumbai", note: "Overnight sleepers" },
  { from: "Ahmedabad", to: "Surat", note: "Frequent daytime buses" },
  { from: "Jaipur", to: "Delhi", note: "Night departures" },
  { from: "Surat", to: "Pune", note: "AC sleepers" },
  { from: "Rajkot", to: "Ahmedabad", note: "Morning and evening" },
  { from: "Ahmedabad", to: "Udaipur", note: "Scenic hill route" },
];

const REASONS = [
  { title: "Pick your exact seat", text: "See the live seat map and choose the seats you want, up to six at a time." },
  { title: "No double bookings", text: "Seats are reserved the moment you confirm, so two people never get the same seat." },
  { title: "Cancel in one click", text: "Cancelled seats go straight back on sale and your ticket shows the new status." },
  { title: "Clear prices", text: "The fare you see is the fare you pay. Total is calculated before you confirm." },
];

export default function Home() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      // Featured = next buses departing from today onwards that still have seats
      const data = await getBuses({ limit: 40 });
      const today = todayString();
      const upcoming = data.filter((b) => b.availableSeats > 0 && b.journeyDate.slice(0, 10) >= today);
      setBuses(upcoming.slice(0, 4));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div>
            <h1>Travel smarter. Book faster.</h1>
            <p className="hero-sub">Intercity buses across Gujarat, Maharashtra and Rajasthan. Choose your bus, choose your seat, and you are done.</p>
          </div>
          <BusIllustration />
        </div>
        <div className="container"><SearchForm /></div>
      </section>

      <section className="section container">
        <h2>Popular routes</h2>
        <div className="route-grid">
          {POPULAR.map((r) => (
            <Link key={r.from + r.to} className="route-card" to={`/search?from=${r.from}&to=${r.to}&date=${todayString()}`}>
              <strong>{r.from} to {r.to}</strong>
              <span className="muted small">{r.note}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <h2>Featured buses</h2>
          <Link to="/search" className="link">See all buses</Link>
        </div>
        {loading && <Loader text="Loading buses..." />}
        {error && <ErrorMessage message={error} onRetry={load} />}
        {!loading && !error && buses.length === 0 && (
          <p className="empty">No buses are scheduled yet. Run <code>npm run seed</code> in the backend folder to add sample buses.</p>
        )}
        <div className="bus-list">{buses.map((b) => <BusCard key={b._id} bus={b} />)}</div>
      </section>

      <section className="section container">
        <h2>Why book here</h2>
        <div className="reason-grid">
          {REASONS.map((r) => (
            <div key={r.title} className="reason">
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
