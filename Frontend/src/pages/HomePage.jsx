import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiActivity, FiFileText, FiUploadCloud, FiClipboard } from "react-icons/fi";
import { Cards } from "./PredictorsPage";
import { UserContext } from "../context/UserContext";
import consultation from "../assets/consultation.png";
import { Brand } from "../components/Navbar";
import "./HomePage.css";

const steps = [
  [FiClipboard, "Choose a predictor", "Pick the health check that matches your report or image."],
  [FiUploadCloud, "Add your information", "Enter measurements or upload a supported file. You can also try a sample."],
  [FiFileText, "Review your result", "Download a PDF and bring your questions to a healthcare professional."],
];

export default function HomePage() {
  const { userInfo } = useContext(UserContext);
  return (
    <main className="home">
      <section className="consultation">
        <img src={consultation} alt="" fetchPriority="high" />
        <div className="wrap">
          <div className="welcome">
            <span><FiActivity /> AI health predictors</span>
            <h1>Your health,<br /><em>made clearer.</em></h1>
            <p>Turn your measurements and medical images into a report you can discuss with your doctor.</p>
            <div className="actions">
              <Link className="primary" to="/predictors">Explore predictors <FiArrowRight /></Link>
              <a className="outline" href="#how-it-works">How it works</a>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap checks">
        <div className="sectionHead">
          <h2>Health predictors</h2>
          <Link to="/predictors">View all <FiArrowRight /></Link>
        </div>
        <Cards />
        <p className="notice">For educational use. A prediction cannot diagnose or rule out a condition.</p>
      </section>
      <section id="how-it-works">
        <div className="wrap">
          <h2>How it works</h2>
          <ol>
            {steps.map(([Icon, title, detail], index) => (
              <li key={title}>
                <Icon aria-hidden="true" />
                <h3>{index + 1}. {title}</h3>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
          <Link className="primary" to={userInfo ? "/dashboard" : "/login"}>
            {userInfo ? "My dashboard" : "Log in or try as guest"} <FiArrowRight />
          </Link>
        </div>
      </section>
      <footer className="wrap">
        <Brand />
        <Link to="/about">About MediMind</Link>
      </footer>
    </main>
  );
}
