import { Link } from "react-router-dom";
import { YEARS } from "../config";
import { ordinals } from "../data/semesters";

function GradCapWatermark() {
  return (
    <svg
      className="card-watermark"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm-7 9.18V16c0 2.21 3.13 4 7 4s7-1.79 7-4v-3.82l-7 3.82-7-3.82z" />
    </svg>
  );
}

function YearCards() {
  return (
    <div className="grid four">
      {YEARS.map((y) => (
        <Link key={y} to={`/year/${y}`} className="card glass">
          <GradCapWatermark />
          <div className="chip">{y}</div>
          <h3>{ordinals[y]} Year</h3>
          <p>Semesters {2 * y - 1} &amp; {2 * y}</p>
          <span className="link">Explore →</span>
        </Link>
      ))}
    </div>
  );
}

function Years() {
  return (
    <>
      <section className="hero">
        <h1>
          RTU B.Tech notes <br />
          <span className="grad">by year and semester</span>
        </h1>
        <p>Choose your year to find semester guides, subject notes, books and previous year question papers (PYQs).</p>
      </section>

      <YearCards />
    </>
  );
}

export default Years;
export { Years, YearCards, GradCapWatermark };
