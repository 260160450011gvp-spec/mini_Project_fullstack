import { Link } from "react-router-dom";
import { calcDuration, formatDate, formatPrice, formatTime, isNextDay } from "../utils/helpers";

// One bus in the search results / featured list
export default function BusCard({ bus }) {
  const soldOut = bus.availableSeats === 0;
  const low = bus.availableSeats > 0 && bus.availableSeats <= 5;

  return (
    <article className="bus-card">
      <div className="bus-main">
        <h3>{bus.busName}</h3>
        <p className="muted">{bus.operatorName} · {bus.busType}</p>
        <p className="muted small">{bus.source} to {bus.destination} · {formatDate(bus.journeyDate)}</p>
        {bus.amenities?.length > 0 && (
          <ul className="chips">{bus.amenities.slice(0, 4).map((a) => <li key={a}>{a}</li>)}</ul>
        )}
      </div>

      <div className="bus-times">
        <div><strong>{formatTime(bus.departureTime)}</strong><span className="muted small">{bus.source}</span></div>
        <div className="bus-duration">
          <span>{calcDuration(bus.departureTime, bus.arrivalTime)}</span>
          <i aria-hidden="true" />
        </div>
        <div>
          <strong>{formatTime(bus.arrivalTime)}</strong>
          <span className="muted small">{bus.destination}{isNextDay(bus.departureTime, bus.arrivalTime) ? " (+1 day)" : ""}</span>
        </div>
      </div>

      <div className="bus-action">
        <p className="price">{formatPrice(bus.price)}<span className="muted small"> / seat</span></p>
        <p className={`seats-left ${soldOut ? "sold" : low ? "low" : ""}`}>
          {soldOut ? "Sold out" : `${bus.availableSeats} seats left`}
        </p>
        {soldOut ? (
          <button className="btn btn-disabled" disabled>Sold out</button>
        ) : (
          <Link to={`/bus/${bus._id}/seats`} className="btn btn-primary">View seats</Link>
        )}
      </div>
    </article>
  );
}
