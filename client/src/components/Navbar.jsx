import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";

export default function Navbar() {
  const [light, setLight] = useState(() =>
    typeof document !== "undefined" && document.documentElement.dataset.theme === "light"
  );
  const label = light ? "Switch to dark mode" : "Switch to light mode";

  function toggleTheme() {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setLight(!light);
    try {
      localStorage.setItem("bb-theme", theme);
    } catch {
      // The theme still works when browser storage is disabled.
    }
  }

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
        <button type="button" className="theme-toggle" onClick={toggleTheme}
          aria-label={label} title={label}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {light ? (
              <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
            ) : (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
              </>
            )}
          </svg>
        </button>
      </nav>
    </header>
  );
}
