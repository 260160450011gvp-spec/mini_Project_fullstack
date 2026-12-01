import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SeatLayout from "../components/SeatLayout";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getBus } from "../services/busService";
import { getErrorMessage } from "../services/api";
import { calcDuration, formatDate, formatPrice, formatTime } from "../utils/helpers";
import { useToast } from "../context/ToastContext";

const MAX_SEATS = 6;

export default function SeatSelection() {
  const { busId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [bus, setBus] = useState(null);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setBus(await getBus(busId)); // always fetch fresh seat data from the database
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [busId]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSeat = (n) => {
    if (bus.bookedSeats.includes(n)) return; // safety check: booked seats can never be selected
    if (selected.includes(n)) return setSelected(selected.filter((s) => s !== n));
    if (selected.length >= MAX_SEATS) return toast.error(`You can select up to ${MAX_SEATS} seats.`);
    setSelected([...selected, n].sort((a, b) => a - b));
  };

  if (loading) return <div className="container page"><Loader text="Loading seat map..." /></div>;
  if (error) return <div className="container page"><ErrorMessage message={error} onRetry={load} /></div>;

  const total = selected.length * bus.price;

  return (
    <div className="container page">
      <button type="button" className="link-btn back" onClick={() => navigate(-1)}>← Back to results</button>
      <h1>{bus.busName}</h1>
      <p className="muted">{bus.operatorName} · {bus.busType} · {bus.source} to {bus.destination} · {formatDate(bus.journeyDate)}</p>

      <div className="seat-layout-page">
        <SeatLayout bus={bus} selected={selected} onToggle={toggleSeat} />

        <aside className="summary">
          <h2>Your trip</h2>
          <dl>
            <dt>Departs</dt><dd>{formatTime(bus.departureTime)} from {bus.source}</dd>
            <dt>Arrives</dt><dd>{formatTime(bus.arrivalTime)} at {bus.destination}</dd>
            <dt>Duration</dt><dd>{calcDuration(bus.departureTime, bus.arrivalTime)}</dd>
            <dt>Fare</dt><dd>{formatPrice(bus.price)} per seat</dd>
            <dt>Seats left</dt><dd>{bus.availableSeats} of {bus.totalSeats}</dd>
          </dl>
          <hr />
          <p><strong>Selected seats:</strong> {selected.length ? selected.join(", ") : "None yet"}</p>
          <p className="total">Total <strong>{formatPrice(total)}</strong></p>
          <button
            className="btn btn-primary btn-block"
            disabled={selected.length === 0}
            onClick={() => navigate(`/bus/${bus._id}/passenger?seats=${selected.join(",")}`)}
          >
            Continue to passenger details
          </button>
        </aside>
      </div>
    </div>
  );
}
