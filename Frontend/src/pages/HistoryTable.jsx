import React from "react";
import { Link, useOutletContext } from "react-router-dom";
import { classify, resultText } from "../utils/results";
import { tests } from "./PredictorsPage";
export function Rows({ items }) {
  if (!items.length)
    return (
      <div className="empty">
        <h3>No tests yet</h3>
        <p>Your results will appear here.</p>
        <Link to="/predictors">Choose a predictor</Link>
      </div>
    );
  return (
    <ul className="rows">
      {items.map(({ _id, testType, result, createdAt }) => {
        const test = tests.find(
          ([, title]) => title.toLowerCase() === testType.toLowerCase(),
        );
        const Icon = test?.[3];
        return (
          <li key={_id}>
            {Icon && (
              <span className={"glyph " + test[0]}>
                <Icon />
              </span>
            )}
            <div>
              <strong>{testType}</strong>
              <small>
                {new Date(createdAt).toLocaleDateString(undefined, {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </small>
            </div>
            <span className={"badge flag" + classify(result)}>
              {resultText(testType, result)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
export default function HistoryTable() {
  const { history, error } = useOutletContext();
  return (
    <section className="panel">
      <h2>Test history</h2>
      <p>Model predictions, newest first</p>
      {history ? (
        <Rows items={history} />
      ) : (
        !error && <p role="status">Loading…</p>
      )}
    </section>
  );
}
