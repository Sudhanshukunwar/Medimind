import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiActivity } from "react-icons/fi";
import { Cards } from "./PredictorsPage";
import { UserContext } from "../context/UserContext";
import visual from "../assets/heartbeat.svg";
export default function HomePage() {
  const { userInfo } = useContext(UserContext);
  return (
    <main className="wrap home">
      <section className="hero">
        <div>
          <span className="kicker">
            <FiActivity /> AI health guide
          </span>
          <h1>
            Understand your
            <br />
            <em>health reports.</em>
          </h1>
          <p>
            Explore four health predictors, review your results and save a
            report to discuss with your clinician.
          </p>
          <div className="actions">
            <Link className="primary" to="/predictors">
              Explore predictors <FiArrowRight />
            </Link>
            <Link className="outline" to={userInfo ? "/dashboard" : "/login"}>
              {userInfo ? "My dashboard" : "Log in"}
            </Link>
          </div>
        </div>
        <img src={visual} alt="" />
      </section>
      <div className="sectionHead">
        <h2>Health predictors</h2>
        <span>Choose a check to begin</span>
      </div>
      <Cards />
      <p className="notice">
        These tools are for learning. A model prediction cannot diagnose or rule
        out a condition.
      </p>
    </main>
  );
}
