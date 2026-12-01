import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { BRAND } from "../utils/helpers";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Link to="/" className="logo" onClick={close}>
          <span className="logo-mark" aria-hidden="true" />
          {BRAND}
        </Link>

        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          <span /><span /><span />
        </button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end onClick={close}>Home</NavLink>
          <NavLink to="/search" onClick={close}>Search Buses</NavLink>
          <NavLink to="/my-bookings" onClick={close}>My Bookings</NavLink>
          <NavLink to="/about" onClick={close}>About</NavLink>
          <NavLink to="/contact" onClick={close}>Contact</NavLink>
          <Link to="/admin" className="btn btn-sm btn-light" onClick={close}>Admin</Link>
        </nav>
      </div>
    </header>
  );
}
