import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { UserContext } from "./context/UserContext";
import { FiMoon, FiSun } from "react-icons/fi";
export const Health = createContext(null);
const fresh = () => ({
  profile: {},
  records: [],
  alarms: [],
  messages: [],
  lang: "English",
  memory: false,
});
export function HealthProvider({ children }) {
  const { userInfo } = useContext(UserContext);
  const key = userInfo?.data?._id;
  return (
    <Device key={key || (userInfo ? "guest" : "anonymous")} id={key}>
      {children}
    </Device>
  );
}
function Device({ id, children }) {
  const storage = id ? "mind.v1." + id : null;
  const [data, set] = useState(() => {
    try {
      return {
        ...fresh(),
        ...(storage ? JSON.parse(localStorage.getItem(storage) || "{}") : {}),
      };
    } catch {
      return fresh();
    }
  });
  const [notice, notify] = useState(""),
    [failed, fail] = useState(false);
  const update = (patch) =>
    set((old) => ({
      ...old,
      ...(typeof patch === "function" ? patch(old) : patch),
    }));
  useEffect(() => {
    if (storage)
      try {
        localStorage.setItem(storage, JSON.stringify(data));
        fail(false);
      } catch {
        fail(true);
      }
  }, [data, storage]);
  const sent = useRef(new Set());
  useEffect(() => {
    const check = () => {
      const d = new Date(),
        time = d.toTimeString().slice(0, 5);
      for (const a of data.alarms) {
        const k = a.id + d.toDateString();
        if (time !== a.time || sent.current.has(k)) continue;
        sent.current.add(k);
        notify((old) => [old, a.title].filter(Boolean).join(", "));
        if (window.Notification?.permission === "granted")
          navigator.serviceWorker?.ready
            .then((reg) =>
              reg.showNotification("MediMind", {
                body: "You have a scheduled reminder.",
                tag: k,
              }),
            )
            .catch(() => {});
      }
    };
    check();
    const timer = setInterval(check, 10000);
    return () => clearInterval(timer);
  }, [data.alarms]);
  return (
    <Health.Provider value={{ data, update, storage }}>
      {children}
      {failed && (
        <div role="alert">
          Device storage unavailable. Changes are temporary.
        </div>
      )}
      {notice && (
        <div className="alarmMsg" role="alert">
          Reminder · {notice}{" "}
          <button onClick={() => notify("")}>Dismiss</button>
        </div>
      )}
    </Health.Provider>
  );
}
export function Theme() {
  const [dark, toggle] = useState(() => {
    try {
      return localStorage.getItem("mind.theme") === "night";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    document.documentElement.classList.toggle("night", dark);
    try {
      localStorage.setItem("mind.theme", dark ? "night" : "day");
    } catch {
      /* Session-only theme */
    }
  }, [dark]);
  return (
    <button
      className="theme"
      aria-label={dark ? "Light mode" : "Dark mode"}
      onClick={() => toggle(!dark)}
    >
      {dark ? <FiSun /> : <FiMoon />}
    </button>
  );
}
