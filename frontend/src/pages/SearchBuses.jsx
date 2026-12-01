import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SearchForm from "../components/SearchForm";
import BusCard from "../components/BusCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import { getBuses } from "../services/busService";
import { getErrorMessage } from "../services/api";
import { formatDate, timeSlot } from "../utils/helpers";

const SLOTS = [
  { id: "Night", label: "Night (before 6 AM)" },
  { id: "Morning", label: "Morning (6 AM to 12 PM)" },
  { id: "Afternoon", label: "Afternoon (12 PM to 6 PM)" },
  { id: "Evening", label: "Evening (after 6 PM)" },
];
const TYPE_FILTERS = ["AC", "Non-AC", "Sleeper", "Seater"];

export default function SearchBuses() {
  const [params] = useSearchParams();
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const date = params.get("date") || "";

  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters (applied in the browser on the results we already fetched)
  const [maxPrice, setMaxPrice] = useState(null);
  const [types, setTypes] = useState([]);
  const [slots, setSlots] = useState([]);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getBuses({ source: from, destination: to, date });
      setBuses(data);
      setMaxPrice(null); // reset the price filter for a new search
      setTypes([]);
      setSlots([]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [from, to, date]); // eslint-disable-line react-hooks/exhaustive-deps

  const highest = useMemo(() => Math.max(0, ...buses.map((b) => b.price)), [buses]);
  const lowest = useMemo(() => (buses.length ? Math.min(...buses.map((b) => b.price)) : 0), [buses]);
  const priceLimit = maxPrice ?? highest;

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const filtered = buses.filter((b) => {
    if (b.price > priceLimit) return false;
    // AC / Non-AC group and Sleeper / Seater group: match any ticked box inside a group
    const climate = types.filter((t) => t === "AC" || t === "Non-AC");
    const layout = types.filter((t) => t === "Sleeper" || t === "Seater");
    const isNonAC = b.busType.startsWith("Non-AC");
    if (climate.length && !climate.includes(isNonAC ? "Non-AC" : "AC")) return false;
    if (layout.length && !layout.some((l) => b.busType.includes(l))) return false;
    if (slots.length && !slots.includes(timeSlot(b.departureTime))) return false;
    return true;
  });

  const clearFilters = () => { setMaxPrice(null); setTypes([]); setSlots([]); };
  const heading = from && to ? `${from} to ${to}` : "All buses";

  return (
    <div className="container page">
      <SearchForm key={`${from}-${to}-${date}`} initial={{ from, to, date }} />

      <div className="results-layout">
        <aside className="filters">
          <div className="filters-head">
            <h2>Filters</h2>
            <button className="link-btn" onClick={clearFilters}>Clear all</button>
          </div>

          <fieldset>
            <legend>Bus type</legend>
            {TYPE_FILTERS.map((t) => (
              <label key={t} className="check">
                <input type="checkbox" checked={types.includes(t)} onChange={() => toggle(types, setTypes, t)} /> {t}
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend>Price up to ₹{priceLimit}</legend>
            <input type="range" min={lowest} max={highest || 1} step="10" value={priceLimit}
              onChange={(e) => setMaxPrice(Number(e.target.value))} disabled={buses.length === 0} aria-label="Maximum price" />
          </fieldset>

          <fieldset>
            <legend>Departure time</legend>
            {SLOTS.map((s) => (
              <label key={s.id} className="check">
                <input type="checkbox" checked={slots.includes(s.id)} onChange={() => toggle(slots, setSlots, s.id)} /> {s.label}
              </label>
            ))}
          </fieldset>
        </aside>

        <section>
          <h1 className="results-title">{heading}</h1>
          {date && <p className="muted">{formatDate(date)}</p>}

          {loading && <Loader text="Finding buses..." />}
          {error && <ErrorMessage message={error} onRetry={load} />}

          {!loading && !error && (
            <>
              <p className="muted results-count">{filtered.length} of {buses.length} buses shown</p>
              {buses.length === 0 && (
                <p className="empty">No buses found for this route and date. Try another date or city pair.</p>
              )}
              {buses.length > 0 && filtered.length === 0 && (
                <p className="empty">No buses match your filters. <button className="link-btn" onClick={clearFilters}>Clear filters</button></p>
              )}
              <div className="bus-list">{filtered.map((b) => <BusCard key={b._id} bus={b} />)}</div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
