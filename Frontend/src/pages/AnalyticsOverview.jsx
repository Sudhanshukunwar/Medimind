import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import { tests } from "./PredictorsPage";
import { Rows } from "./HistoryTable";
import { FiArrowRight } from "react-icons/fi";
export default function AnalyticsOverview() {
  const { history, error } = useOutletContext();
  if (!history) return error ? null : <p role="status">Loading your tests…</p>;
  const total = history.length;
  let end = 0;
  const items = tests.map(([id, title]) => {
    const count = history.filter(
      (entry) => entry.testType.toLowerCase() === title.toLowerCase(),
    ).length;
    const start = end;
    end += total ? (100 * count) / total : 0;
    return {
      id,
      title,
      count,
      segment: "var(--" + id + ") " + start + "% " + end + "%",
    };
  });
  return (
    <div className="overview">
      <section className="panel">
        <h2>Tests by type</h2>
        <p>All recorded predictions</p>
        <div className="distribution">
          <div
            className="ring"
            aria-hidden="true"
            style={{
              background: total
                ? "conic-gradient(" +
                  items.map((i) => i.segment).join(",") +
                  ")"
                : "#e6efef",
            }}
          >
            <div>
              <strong>{total}</strong>
              {total === 1 ? "test" : "tests"}
            </div>
          </div>
          <ul className="counts" aria-label={total + " tests"}>
            {items.map(({ id, title, count }) => (
              <li key={id}>
                <i style={{ background: "var(--" + id + ")" }} />
                {title}
                <b>{count}</b>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="panel">
        <div className="sectionHead">
          <h2>Recent tests</h2>
          <Link to="/dashboard/history">
            View all <FiArrowRight />
          </Link>
        </div>
        <Rows items={history.slice(0, 4)} />
      </section>
    </div>
  );
}
