import React, { useState, useContext } from "react";
import { calendar } from "../utils/calendar";
import { Health } from "../Health";
import { Link } from "react-router-dom";
import {
  FiActivity,
  FiBell,
  FiMapPin,
  FiUser,
  FiCamera,
  FiPlus,
  FiTrash2,
  FiDownload,
} from "react-icons/fi";
import { readings, scan } from "../utils/scan";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
const metrics = {
  glucose: "Glucose (mg/dL)",
  sys: "Systolic (mmHg)",
  dia: "Diastolic (mmHg)",
  bmi: "BMI",
  weight: "Weight (kg)",
  pulse: "Pulse (bpm)",
};
const today = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
const tabs = [
  ["Trends", FiActivity],
  ["Scan report", FiCamera],
  ["Health profile", FiUser],
  ["Reminders", FiBell],
  ["Nearby care", FiMapPin],
];
const profile = {
  age: "Age",
  height: "Height (cm)",
  weight: "Weight (kg)",
  allergies: "Allergies",
  conditions: "Conditions",
  medicines: "Medications",
};
function Fields({ labels, values, set }) {
  return (
    <div className="healthFields">
      {Object.entries(labels).map(([key, label]) => {
        const number = !["allergies", "conditions", "medicines"].includes(key);
        return (
          <label key={key}>
            {label}
            <input
              type={number ? "number" : "text"}
              min={number ? 0.01 : undefined}
              max={key === "age" ? 125 : undefined}
              maxLength={150}
              step={key === "age" ? 1 : "any"}
              value={values[key] ?? ""}
              onChange={(e) => set({ ...values, [key]: e.target.value })}
            />
          </label>
        );
      })}
    </div>
  );
}
export default function Hub() {
  const { data, update, storage } = useContext(Health);
  const [tab, go] = useState(0),
    [metric, choose] = useState("glucose"),
    [draft, edit] = useState({}),
    [date, when] = useState(today),
    [person, setPerson] = useState(data.profile),
    [msg, say] = useState(""),
    [busy, lock] = useState(false),
    [raw, show] = useState(""),
    [area, place] = useState(""),
    [kind, specialty] = useState("Hospital"),
    [adding, add] = useState(false);
  const [demo, preview] = useState(false);
  const sample = [105, 103, 109, 98, 106, 101].map((glucose, i) => ({
    date: "2026-11-" + (10 + i),
    glucose,
    sys: 116 + i,
    dia: 76 + i,
    bmi: 22 + i / 10,
    weight: 62 + i / 4,
    pulse: 73 + i,
  }));
  const points = (demo ? sample : data.records)
    .filter((x) => x[metric])
    .sort((a, b) => a.date.localeCompare(b.date));
  function save(e) {
    e.preventDefault();
    const values = Object.fromEntries(
      Object.entries(draft)
        .filter(([, v]) => v)
        .map(([k, v]) => [k, Number(v)]),
    );
    const key = Object.keys(values)[0];
    if (!key) return say("Enter at least one measurement.");
    update({
      records: [{ id: crypto.randomUUID(), date, ...values }, ...data.records],
    });
    preview(false);
    choose(key);
    edit({});
    show("");
    add(false);
    go(0);
    say("Reading saved.");
  }
  const form = (
    <form onSubmit={save}>
      <label>
        Measurement date
        <input
          required
          type="date"
          max={today()}
          value={date}
          onChange={(e) => when(e.target.value)}
        />
      </label>
      <Fields labels={metrics} values={draft} set={edit} />
      <button className="primary">Save readings</button>
    </form>
  );
  async function read(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    lock(true);
    edit({});
    show("");
    say("Reading…");
    try {
      const text = await scan(f, say);
      const vals = readings(text);
      edit(vals);
      show(text);
      say(
        Object.keys(vals).length
          ? "Check the first matching values, units and date before saving."
          : "No supported values found. Review the text and enter them manually.",
      );
    } catch {
      say(
        "Could not read this file. Try an unlocked PDF or a clearer photo under 12 MB.",
      );
    } finally {
      lock(false);
    }
  }
  return (
    <section className="hub">
      <div className="hubTop">
        <div>
          <h2>My health</h2>
          <p>
            {storage
              ? "Saved in this browser on this device."
              : "Guest mode · Entries last until reload or logout."}
          </p>
        </div>
        <Link to="/dashboard/chat">Ask MediBot →</Link>
      </div>
      <div className="toolNav">
        {tabs.map(([label, Icon], i) => (
          <button
            key={label}
            disabled={busy}
            aria-pressed={tab === i}
            onClick={() => {
              go(i);
              say("");
            }}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
      <div className="panel">
        {msg && (
          <p className="notice" role="status">
            {msg}
          </p>
        )}
        {tab === 0 && (
          <>
            <div className="sectionHead">
              <h3>Measurement trends</h3>
              <button
                className="primary"
                onClick={() => {
                  preview(false);
                  add(!adding);
                }}
              >
                {adding ? (
                  "Cancel"
                ) : (
                  <>
                    <FiPlus />
                    Add reading
                  </>
                )}
              </button>
            </div>
            {!adding && (
              <button className="latest" onClick={() => preview(!demo)}>
                {demo
                  ? "Sample data · Return to my readings"
                  : "Preview a sample chart"}
              </button>
            )}
            {adding && form}
            <label>
              Track
              <select value={metric} onChange={(e) => choose(e.target.value)}>
                {Object.entries(metrics).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            {points.length ? (
              <>
                <strong className="reading">{points.at(-1)[metric]}</strong>{" "}
                <small>Latest · {points.at(-1).date}</small>
                <ResponsiveContainer width="100%" height={218}>
                  <LineChart
                    data={points}
                    margin={{ top: 15, right: 30, left: -15 }}
                  >
                    <CartesianGrid vertical={false} stroke="#8496b540" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(s) => s.slice(5)}
                      minTickGap={28}
                    />
                    <YAxis domain={["auto", "auto"]} />
                    <Tooltip
                      contentStyle={{ background: "#fff", color: "#142652" }}
                    />
                    <Line
                      type="linear"
                      name={metrics[metric]}
                      dataKey={metric}
                      stroke="#4084ff"
                      strokeWidth={3}
                      dot={{ r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </>
            ) : (
              <div className="quiet">
                Add a reading or scan a report to start tracking{" "}
                {metrics[metric].toLowerCase()}.
              </div>
            )}
            {!demo &&
              data.records.map((item) => (
                <div className="logRow" key={item.id}>
                  <b>{item.date}</b>
                  <span>
                    {Object.keys(metrics)
                      .filter((k) => item[k])
                      .map((k) => metrics[k] + " " + item[k])
                      .join(" · ")}
                  </span>
                  <button
                    aria-label={"Delete reading " + item.date}
                    onClick={() => {
                      if (confirm("Delete this reading?"))
                        update({
                          records: data.records.filter((x) => x.id !== item.id),
                        });
                    }}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
          </>
        )}
        {tab === 1 && (
          <>
            <h3>Scan a report</h3>
            <p>
              English text, photos or scanned PDFs · first five pages · 12 MB
              max. Processing stays in this browser.
            </p>
            <input
              aria-label="Report file"
              disabled={busy}
              type="file"
              accept="application/pdf,image/png,image/jpeg"
              onChange={read}
            />
            {raw && (
              <details>
                <summary>Review extracted text</summary>
                <pre>{raw}</pre>
              </details>
            )}
            {!busy && form}
          </>
        )}
        {tab === 2 && (
          <>
            <h3>Health profile</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                update({ profile: person });
                say("Health profile saved.");
              }}
            >
              <Fields labels={profile} values={person} set={setPerson} />
              {+person.height > 0 && +person.weight > 0 && (
                <p>
                  Calculated BMI ·{" "}
                  {(person.weight / (person.height / 100) ** 2).toFixed(1)}
                </p>
              )}
              <button className="primary">Save profile</button>
            </form>
            <p>
              Use a private device. Saved details are accessible to people using
              this browser and account.
            </p>
            <button
              className="latest"
              onClick={() => {
                if (
                  confirm(
                    "Clear this device’s profile, reminders, chat memory and readings?",
                  )
                ) {
                  update({
                    profile: {},
                    alarms: [],
                    records: [],
                    messages: [],
                    memory: false,
                  });
                  setPerson({});
                  edit({});
                  show("");
                  say("Device data cleared.");
                }
              }}
            >
              Clear health hub data
            </button>
          </>
        )}
        {tab === 3 && (
          <>
            <h3>Daily medicine reminders</h3>
            <p>
              Keep this app open and active. Browsers can pause timers when the
              screen locks or the app closes.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.target);
                update({
                  alarms: [
                    ...data.alarms,
                    {
                      id: crypto.randomUUID(),
                      title: f.get("title"),
                      time: f.get("time"),
                    },
                  ],
                });
                e.target.reset();
                say("Daily reminder added.");
              }}
            >
              <div className="healthFields">
                <label>
                  Medication
                  <input required maxLength={80} name="title" />
                </label>
                <label>
                  Local time
                  <input required type="time" name="time" />
                </label>
              </div>
              <div className="actions">
                <button className="primary">Add reminder</button>
                <button
                  type="button"
                  className="outline"
                  onClick={async () =>
                    say(
                      window.Notification &&
                        (await Notification.requestPermission()) === "granted"
                        ? "Device notifications enabled."
                        : "In-app alerts only.",
                    )
                  }
                >
                  Enable notifications
                </button>
              </div>
            </form>
            {data.alarms.map((a) => (
              <div className="logRow" key={a.id}>
                <b>{a.time}</b>
                <span>
                  {a.title} ·{" "}
                  <a download="reminder.ics" href={calendar(a)}>
                    Add to calendar
                  </a>
                </span>
                <button
                  aria-label="Remove reminder"
                  onClick={() =>
                    update({ alarms: data.alarms.filter((x) => x.id !== a.id) })
                  }
                >
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </>
        )}
        {tab === 4 && (
          <>
            <h3>Find nearby care</h3>
            <p>
              Open Google Maps to check distance, hours and directions. Leave
              the area blank to use Maps’ location settings.
            </p>
            <div className="healthFields">
              <label>
                Care type
                <select
                  value={kind}
                  onChange={(e) => specialty(e.target.value)}
                >
                  {[
                    "Hospital",
                    "Cardiologist",
                    "Pulmonologist",
                    "Oncologist",
                    "Endocrinologist",
                    "General physician",
                    "Pharmacy",
                  ].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                City or neighbourhood
                <input value={area} onChange={(e) => place(e.target.value)} />
              </label>
            </div>
            <a
              className="primary"
              target="_blank"
              rel="noopener noreferrer"
              href={
                "https://www.google.com/maps/search/?api=1&query=" +
                encodeURIComponent(kind + " near " + (area.trim() || "me"))
              }
            >
              Search Google Maps ↗
            </a>
          </>
        )}
      </div>
      <details className="install">
        <summary>
          <FiDownload /> Install MediMind
        </summary>
        <p>
          In Chrome or Edge use the browser menu and choose Install app or Add
          to Home screen. On iPhone use Share → Add to Home Screen. Online
          services require internet.
        </p>
      </details>
    </section>
  );
}
