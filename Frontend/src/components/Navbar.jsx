import React, { useContext, useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FiMenu, FiX, FiLogOut } from "react-icons/fi";
import logo from "../assets/medimind-logo.png";
import {Theme} from "../Health";
import Chatbot from "./Chatbot";
import { UserContext } from "../context/UserContext";
export function Brand() {
  return (
    <Link className="brand" to="/">
      <img src={logo} alt="MediMind" />
    </Link>
  );
}
export default function Navbar() {
  const { userInfo, loading, logout } = useContext(UserContext),
    [open, set] = useState(false),
    { pathname } = useLocation();
  useEffect(() => {
    set(false);
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      <div className="wrap bar">
        <Brand />
        <Chatbot /><Theme/>
        <button
          aria-expanded={open}
          aria-controls="links"
          aria-label={open ? "Close menu" : "Open menu"}
          className="toggle"
          onClick={() => set(!open)}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
        <nav
          id="links"
          className={open ? "expanded" : ""}
          onClick={() => set(false)}
        >
          <NavLink to="/">Home</NavLink>
          <NavLink to="/predictors">Predictors</NavLink>
          {userInfo && <NavLink to="/dashboard">Dashboard</NavLink>}
          <NavLink to="/about">About us</NavLink>
          <div className="actions">
            {!loading &&
              (userInfo ? (
                <>
                  <Link className="identity" to="/dashboard/profile">
                    {userInfo.data.username}
                  </Link>
                  <button className="outline" onClick={logout}>
                    <FiLogOut />
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login">Log in</Link>
                  <Link className="primary" to="/signup">
                    Sign up
                  </Link>
                </>
              ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
