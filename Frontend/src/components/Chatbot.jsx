import React, { useState, useContext, useEffect, useRef } from "react";
import { FiMessageCircle, FiX, FiSend } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import { UserContext, api } from "../context/UserContext";
import { Health } from "../Health";
import { explainLatest } from "../utils/explainLatest";
export function Conversation({ close }) {
  const { userInfo, entries } = useContext(UserContext),
    log = useRef();
  const name = userInfo?.data?.fullname?.trim().split(/\s+/)[0];
  const { data, update } = useContext(Health);
  const [share, consent] = useState(false);
  const [rows, set] = useState(
      data.memory && data.messages.length
        ? data.messages
        : [
            {
              text:
                (name ? "Hello, " + name : "Hello") +
                ". I am MediBot. Ask about symptoms, medical tests or care options.",
            },
          ],
    ),
    [message, write] = useState(""),
    [busy, lock] = useState(false);
  useEffect(() => {
    if (data.memory) update({ messages: rows.slice(-16) });
    log.current.scrollTop = log.current.scrollHeight;
  }, [rows, busy]);
  async function send(e, latest = false) {
    e.preventDefault();
    if ((!latest && !message.trim()) || busy) return;
    lock(true);
    set((r) => [
      ...r,
      {
        me: true,
        private: latest || share,
        text: latest ? "Explain my latest result" : message,
      },
    ]);
    if (!latest) write("");
    try {
      let context = "";
      if (share && !latest) {
        const history = userInfo.data.guest
          ? entries
          : (await api("/api/v1/history/all")).data;
        context =
          " Health context for this question only (unverified, never diagnostic): " +
          JSON.stringify({
            profile: data.profile,
            measurements: data.records.slice(0, 3),
            predictions: history.slice(0, 3).map((x) => [x.testType, x.result]),
          }).slice(0, 750);
      }
      const previous = data.memory
        ? JSON.stringify(
            rows.filter((row) => share || !row.private).slice(-6),
          ).slice(-520)
        : "";
      const question =
        "Answer in " + data.lang + ". Health question: " + message;
      const prompt =
        question + context + (previous ? " Earlier messages: " + previous : "");
      if (!latest && prompt.length > 1600) {
        set((r) => [
          ...r,
          { text: "Please shorten the question or turn off context sharing." },
        ]);
        write(message);
        return;
      }
      const reply = latest
        ? explainLatest(
            userInfo.data.guest
              ? entries
              : (await api("/api/v1/history/all")).data,
          )
        : (await api("/api/v1/ai/chat", { message: prompt })).reply;
      set((r) => [...r, { text: reply, private: latest || share }]);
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
      {userInfo && (
        <button
          type="button"
          className="latest"
          disabled={busy}
          onClick={(e) => send(e, true)}
        >
          Explain my latest result
        </button>
      )}
      {userInfo && (
        <details className="memory">
          <summary>
            {data.lang} · Memory {data.memory ? "on" : "off"}
          </summary>
          <select
            aria-label="Reply language"
            value={data.lang}
            onChange={(e) => update({ lang: e.target.value })}
          >
            {["English", "Hindi", "Hinglish"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <label>
            <input
              type="checkbox"
              checked={data.memory}
              onChange={(e) =>
                update({
                  memory: e.target.checked,
                  messages: e.target.checked ? rows.slice(-16) : [],
                })
              }
            />{" "}
            Remember this chat and send recent messages to Gemini. Turn off to
            erase saved chat.
          </label>
          <label>
            <input
              type="checkbox"
              checked={share}
              onChange={(e) => consent(e.target.checked)}
            />{" "}
            Include profile, recent readings and predictions with questions to
            Gemini until chat closes.
          </label>
          <button
            onClick={() => {
              set([]);
              consent(false);
              update({ memory: false, messages: [] });
            }}
          >
            Forget chat
          </button>
        </details>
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
            placeholder="Ask about your health…"
            maxLength={1500}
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
      className="floatingBot"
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
