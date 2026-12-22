import React, { useState, useContext, useEffect, useRef } from "react";
import { FiMessageCircle, FiX, FiSend } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import { UserContext, api } from "../context/UserContext";
import { explainLatest } from "../utils/explainLatest";
export function Conversation({ close }) {
  const { userInfo, entries } = useContext(UserContext),
    log = useRef();
  const name = userInfo?.data?.fullname?.trim().split(/\s+/)[0];
  const [rows, set] = useState([
      {
        text: (name ? "Hello, " + name : "Hello") + ". I am MediBot. Ask about symptoms, medical tests or care options.",
      },
    ]),
    [message, write] = useState(""),
    [busy, lock] = useState(false);
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [rows, busy]);
  async function send(e, latest = false) {
    e.preventDefault();
    if ((!latest && !message.trim()) || busy) return;
    lock(true);
    set((r) => [...r, { me: true, text: latest ? "Explain my latest result" : message }]);
    if (!latest) write("");
    try {
      const reply = latest
        ? explainLatest(userInfo.data.guest ? entries : (await api("/api/v1/history/all")).data)
        : (await api("/api/v1/ai/chat", { message })).reply;
      set((r) => [...r, { text: reply }]);
    } catch {
      set((r) => [
        ...r,
        { text: "MediBot could not reply. Check your session and try again." },
      ]);
    } finally {
      lock(false);
    }
  }
  return (
    <section className="panel conversation">
      <div className="sectionHead">
        <h2>MediBot</h2>
        {close && (
          <button aria-label="Close chat" onClick={close}>
            <FiX />
          </button>
        )}
      </div>
      <small>Typed questions go to Gemini. Omit identifying details. AI can be wrong. For emergencies, call local emergency services.</small>
      {userInfo && (
        <button type="button" className="latest" disabled={busy} onClick={(e) => send(e, true)}>
          Explain my latest result
        </button>
      )}
      <div role="log" ref={log}>
        {rows.map((r, i) => (
          <p key={i} className={r.me ? "mine" : ""}>
            {r.text}
          </p>
        ))}
        {busy && <p>Thinking…</p>}
      </div>
      {userInfo ? (
        <form onSubmit={send}>
          <input
            aria-label="Message MediBot"
            placeholder="Ask about your health…" maxLength={1600}
            value={message}
            onChange={(e) => write(e.target.value)}
          />
          <button
            className="primary"
            aria-label="Send"
            disabled={busy || !message.trim()}
          >
            <FiSend />
          </button>
        </form>
      ) : (
        <Link className="primary" to="/login">
          Log in to chat
        </Link>
      )}
    </section>
  );
}
export default function Chatbot() {
  const [open, set] = useState(false),
    { pathname } = useLocation();
  useEffect(() => set(false), [pathname]);
  if (pathname === "/dashboard/chat") return null;
  return (
    <aside className="floatingBot"
      onKeyDown={(e) => {
        if (e.key === "Escape") set(false);
      }}
    >
      {open ? (
        <Conversation close={() => set(false)} />
      ) : (
        <button
          className="primary bubble"
          aria-label="Open MediBot"
          onClick={() => set(true)}
        >
          <FiMessageCircle />
          <span>MediBot</span>
        </button>
      )}
    </aside>
  );
}
