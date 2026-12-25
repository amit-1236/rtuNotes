import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";

export default function Navbar() {
  return (
    <header className="glass-nav">
      <Link to="/" className="brand-link">
        <Logo />
      </Link>
      <nav aria-label="Main">
        <Link to="/years" className="btn small">Years</Link>
        <Link to="/contact" className="btn small">Contact</Link>
        <Link to="/admin" className="btn small">Admin</Link>
        <NavLink to="/about" className="btn small">About</NavLink>


      </nav>
    </header>
  );
}
