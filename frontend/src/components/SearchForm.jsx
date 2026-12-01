import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CITIES, todayString } from "../utils/helpers";

// Search form used on the Home page and the Search results page
export default function SearchForm({ initial = {} }) {
  const navigate = useNavigate();
  const [from, setFrom] = useState(initial.from || "");
  const [to, setTo] = useState(initial.to || "");
  const [date, setDate] = useState(initial.date || todayString());
  const [error, setError] = useState("");

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!from.trim() || !to.trim()) return setError("Enter both the departure and destination city.");
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) return setError("Departure and destination must be different.");
    if (!date) return setError("Pick a journey date.");
    setError("");
    navigate(`/search?from=${encodeURIComponent(from.trim())}&to=${encodeURIComponent(to.trim())}&date=${date}`);
  };

  return (
    <form className="search-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="from">From</label>
        <input id="from" list="city-list" value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Departure city" autoComplete="off" />
      </div>
      <button type="button" className="swap-btn" onClick={swap} aria-label="Swap cities">⇄</button>
      <div className="field">
        <label htmlFor="to">To</label>
        <input id="to" list="city-list" value={to} onChange={(e) => setTo(e.target.value)} placeholder="Destination city" autoComplete="off" />
      </div>
      <div className="field">
        <label htmlFor="date">Journey date</label>
        <input id="date" type="date" min={todayString()} value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <datalist id="city-list">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
      <button type="submit" className="btn btn-primary btn-lg">Search buses</button>
      {error && <p className="form-error search-error" role="alert">{error}</p>}
    </form>
  );
}
