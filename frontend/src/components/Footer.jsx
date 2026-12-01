import { Link } from "react-router-dom";
import { BRAND } from "../utils/helpers";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="logo"><span className="logo-mark" aria-hidden="true" />{BRAND}</div>
          <p>Compare intercity buses, pick your exact seat and book in under a minute.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link to="/search">Search buses</Link>
          <Link to="/my-bookings">My bookings</Link>
          <Link to="/about">About us</Link>
          <Link to="/contact">Contact us</Link>
        </div>
        <div>
          <h4>Popular routes</h4>
          <Link to="/search?from=Ahmedabad&to=Mumbai">Ahmedabad to Mumbai</Link>
          <Link to="/search?from=Ahmedabad&to=Surat">Ahmedabad to Surat</Link>
          <Link to="/search?from=Jaipur&to=Delhi">Jaipur to Delhi</Link>
        </div>
        <div>
          <h4>Academic project</h4>
          <p>MCA Semester 1 mini project. Payments are a demo: no real money is charged.</p>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} {BRAND}. Built with the MERN stack.</div>
    </footer>
  );
}
