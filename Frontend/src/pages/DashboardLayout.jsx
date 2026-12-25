import React, { useContext, useState, useEffect } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { UserContext, api } from "../context/UserContext";
import {
  FiHeart,
  FiPieChart,
  FiClock,
  FiUser,
  FiMessageCircle,
  FiPlus,
} from "react-icons/fi";
export default function DashboardLayout() {
  const location = useLocation();
  const {
    userInfo: { data: user },
    entries,
  } = useContext(UserContext);
  const [history, set] = useState(null),
    [error, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (user.guest) return;
    let current = true;
    fail(false);
    api("/api/v1/history/all")
      .then((r) => {
        if (current) set(r.data);
      })
      .catch(() => {
        if (current) fail(true);
      });
    return () => {
      current = false;
    };
  }, [user, attempt]);
  return (
    <main className="wrap section">
      <div className="sectionHead">
        <h1>My dashboard</h1>
        <Link className="primary" to="/predictors">
          <FiPlus />
          New test
        </Link>
      </div>
      <nav aria-label="Dashboard" className="tabs">
        {[
          ["", "Overview", FiPieChart],
          ["health", "Health", FiHeart],
          ["history", "History", FiClock],
          ["chat", "MediBot", FiMessageCircle],
          ["profile", "Profile", FiUser],
        ].map(([path, title, Icon]) => (
          <NavLink key={title} end to={"/dashboard" + (path ? "/" + path : "")}>
            <Icon />
            {title}
          </NavLink>
        ))}
      </nav>
      {user.guest && location.pathname !== "/dashboard/health" && (
        <p className="notice">
          Guest session · Results clear when you refresh or log out.
        </p>
      )}
      {error && (
        <div role="alert">
          History could not load.{" "}
          <button onClick={() => retry(attempt + 1)}>Retry</button>
        </div>
      )}
      <Outlet context={{ history: user.guest ? entries : history, error }} />
    </main>
  );
}
