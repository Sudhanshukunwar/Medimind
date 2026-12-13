import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../context/UserContext";
import { Brand } from "../components/Navbar";
import { FiArrowRight, FiUser } from "react-icons/fi";
export default function LoginPage({ signup = false }) {
  const [error, set] = useState(""),
    [busy, lock] = useState(false),
    loc = useLocation();
  const next = loc.state?.from?.startsWith("/predictors/")
    ? loc.state.from
    : "/dashboard";
  async function submit(kind, body) {
    if (busy) return;
    lock(true);
    set("");
    try {
      await api("/api/v1/users/" + kind, body);
      const session = await api("/api/v1/users/profile");
      if (!session.data) {
        set(
          "Your browser did not keep the session. Allow site cookies and retry.",
        );
        return;
      }
      window.location.replace(next);
    } catch (e) {
      set(
        e.status === 409
          ? "That email or username is already registered."
          : kind === "login" && [401, 404].includes(e.status)
            ? "Email or password does not match."
            : "Could not start your session. Please try again.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <main className="auth">
      <section className="panel">
        <Brand />
        <h1>{signup ? "Create an account" : "Welcome back"}</h1>
        <p>
          {signup
            ? "Keep your results together in a personal dashboard."
            : "Log in to use predictors and see your history."}
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.currentTarget));
            for (const k in data)
              if (k !== "password") data[k] = data[k].trim();
            if (Object.values(data).some((v) => !v.trim()))
              return set("Complete every field.");
            submit(signup ? "register" : "login", data);
          }}
        >
          {signup && (
            <>
              <label>
                Full name
                <input name="fullname" autoComplete="name" required />
              </label>
              <label>
                Username
                <input name="username" autoComplete="username" required />
              </label>
            </>
          )}
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            Password{signup ? " (at least 6 characters)" : ""}
            <input
              type="password"
              name="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={signup ? 6 : undefined}
              required
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="primary">
            {busy ? "Please wait…" : signup ? "Sign up" : "Log in"}
            <FiArrowRight />
          </button>
        </form>
        {!signup && (
          <>
            <button
              disabled={busy}
              className="outline"
              onClick={() => submit("guest", {})}
            >
              <FiUser />
              Log in as guest
            </button>
            <small>
              Guest access lasts one hour. Guest history clears on refresh or
              logout.
            </small>
          </>
        )}
        <p>
          {signup ? "Already registered?" : "New to MediMind?"}{" "}
          <Link to={signup ? "/login" : "/signup"} state={loc.state}>
            {signup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </section>
    </main>
  );
}
