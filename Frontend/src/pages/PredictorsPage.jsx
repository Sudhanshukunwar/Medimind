import React from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight, FiHeart, FiDroplet } from "react-icons/fi";
import { FaLungs, FaRibbon } from "react-icons/fa";
export const tests = [
  ["heart", "Heart disease", "13 measurements or a PDF report", FiHeart],
  ["diabetes", "Diabetes", "8 measurements or a PDF report", FiDroplet],
  ["lung", "Lung cancer", "A lung CT image", FaLungs],
  ["breast", "Breast cancer", "A breast tissue microscopy image", FaRibbon],
];
export function Cards() {
  return (
    <div className="cards">
      {tests.map(([id, name, detail, Icon]) => (
        <Link key={id} className={"panel test " + id} to={"/predictors/" + id}>
          <span className="glyph">
            <Icon />
          </span>
          <FiArrowUpRight />
          <h3>{name}</h3>
          <p>{detail}</p>
        </Link>
      ))}
    </div>
  );
}
export default function PredictorsPage() {
  return (
    <main className="wrap section">
      <span className="kicker">Predictors</span>
      <h1>Choose a health check</h1>
      <p>
        Try the sample files or enter your own information. Review each input
        before you submit.
      </p>
      <Cards />
      <p className="notice">
        For educational use. A model prediction cannot diagnose or rule out a
        condition. Discuss your results with a qualified clinician.
      </p>
    </main>
  );
}
