// Interactive seat map.
// Green = available, Blue = selected by you, Red = already booked.
export default function SeatLayout({ bus, selected, onToggle }) {
  const sleeper = bus.busType.includes("Sleeper");
  const seats = Array.from({ length: bus.totalSeats }, (_, i) => i + 1);

  // Group seats into rows of 4: [2 seats] aisle [2 seats]
  const rows = [];
  for (let i = 0; i < seats.length; i += 4) rows.push(seats.slice(i, i + 4));

  const renderSeat = (n) => {
    const booked = bus.bookedSeats.includes(n);
    const isSelected = selected.includes(n);
    const status = booked ? "booked" : isSelected ? "selected" : "available";
    return (
      <button
        key={n}
        type="button"
        className={`seat seat-${status} ${sleeper ? "seat-sleeper" : ""}`}
        disabled={booked} // booked seats cannot be clicked
        onClick={() => onToggle(n)}
        aria-pressed={isSelected}
        aria-label={`Seat ${n}, ${status}`}
      >
        {n}
      </button>
    );
  };

  return (
    <div className="seat-map">
      <div className="seat-legend">
        <span><i className="seat-dot seat-available" />Available</span>
        <span><i className="seat-dot seat-selected" />Selected</span>
        <span><i className="seat-dot seat-booked" />Booked</span>
      </div>
      <div className="bus-shell">
        <div className="driver-row"><span className="driver">Driver</span></div>
        {rows.map((row, i) => (
          <div className="seat-row" key={i}>
            <div className="seat-pair">{row.slice(0, 2).map(renderSeat)}</div>
            <div className="aisle" />
            <div className="seat-pair">{row.slice(2).map(renderSeat)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
