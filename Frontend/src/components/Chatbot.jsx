import React, { useState, useContext, useEffect, useRef } from "react";
import { FiMessageCircle, FiX, FiSend } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import { UserContext, api } from "../context/UserContext";
export function Conversation({ close }) {
  const { userInfo } = useContext(UserContext),
    log = useRef();
  const [rows, set] = useState([
      {
        text: "Hello, I’m MediBot. What would you like to understand about your report?",
      },
    ]),
    [message, write] = useState(""),
    [busy, lock] = useState(false);
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [rows, busy]);
  async function send(e) {
    e.preventDefault();
    if (!message.trim() || busy) return;
    lock(true);
    set((r) => [...r, { me: true, text: message }]);
    write("");
    try {
      const { reply } = await api("/api/v1/ai/chat", { message });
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
      <small>AI responses can be wrong. Leave out personal details.</small>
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
            placeholder="Ask MediBot…"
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
    <aside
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
