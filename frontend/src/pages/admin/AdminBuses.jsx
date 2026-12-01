import { useEffect, useState } from "react";
import Loader from "../../components/Loader";
import ErrorMessage from "../../components/ErrorMessage";
import BusForm from "../../components/BusForm";
import { deleteBus, getBuses } from "../../services/busService";
import { getErrorMessage } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { formatDate, formatPrice, formatTime } from "../../utils/helpers";

export default function AdminBuses() {
  const toast = useToast();
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [formBus, setFormBus] = useState(undefined); // undefined = closed, null = add, object = edit

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setBuses(await getBuses());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (bus) => {
    if (!window.confirm(`Delete ${bus.busName} (${bus.busNumber}) on ${formatDate(bus.journeyDate)}?`)) return;
    try {
      await deleteBus(bus._id);
      setBuses((list) => list.filter((b) => b._id !== bus._id));
      toast.success("Bus deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSaved = () => {
    toast.success(formBus ? "Bus updated" : "Bus added");
    setFormBus(undefined);
    load(); // reload from the database so the list is always accurate
  };

  const q = query.trim().toLowerCase();
  const shown = buses.filter((b) => !q || `${b.busName} ${b.busNumber} ${b.operatorName} ${b.source} ${b.destination}`.toLowerCase().includes(q));

  return (
    <>
      <div className="section-head">
        <h1>Manage buses</h1>
        <button className="btn btn-primary" onClick={() => setFormBus(null)}>Add bus</button>
      </div>
      <input className="admin-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, number, operator or city" aria-label="Search buses" />

      {loading && <Loader text="Loading buses..." />}
      {error && <ErrorMessage message={error} onRetry={load} />}
      {!loading && !error && shown.length === 0 && <p className="empty">No buses found. Add one with the button above.</p>}

      {shown.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Bus</th><th>Route</th><th>Date and time</th><th>Type</th><th>Price</th><th>Seats</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b._id}>
                  <td><strong>{b.busName}</strong><br /><span className="muted small">{b.busNumber} · {b.operatorName}</span></td>
                  <td>{b.source} to {b.destination}</td>
                  <td>{formatDate(b.journeyDate)}<br /><span className="muted small">{formatTime(b.departureTime)} to {formatTime(b.arrivalTime)}</span></td>
                  <td>{b.busType}</td>
                  <td>{formatPrice(b.price)}</td>
                  <td>{b.availableSeats} / {b.totalSeats}</td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn-sm btn-outline" onClick={() => setFormBus(b)}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(b)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formBus !== undefined && <BusForm bus={formBus} onClose={() => setFormBus(undefined)} onSaved={handleSaved} />}
    </>
  );
}
