import React, { useState, useRef, useContext } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowLeft,
  FiArrowRight,
  FiDownload,
  FiUploadCloud,
  FiRefreshCw,
} from "react-icons/fi";
import { UserContext, api } from "../context/UserContext";
import {
  heart,
  diabetes,
  imageFields,
  details,
  validate,
  fromReport,
} from "../utils/fields";
import { resultText, classify } from "../utils/results";
import { parseLungResult } from "../utils/lungResult";
import Compare from "../Compare";
import { tests } from "./PredictorsPage";
const heartLabels = [
  "HeartReport_Suffering.pdf",
  "HeartReport_NotSuffering.pdf",
  "HeartDummy.pdf",
];
export default function Prediction({ type }) {
  const [, title, description, Icon] = tests.find((t) => t[0] === type);
  const fields = { heart, diabetes }[type] || imageFields,
    image = fields === imageFields;
  const category = type[0].toUpperCase() + type.slice(1);
  const testType = title.replace(/\b\w/g, (c) => c.toUpperCase());
  const files = image
    ? [category + "_Cancerous.zip", category + "_NonCancerous.zip"]
    : type === "heart"
      ? heartLabels
      : [
          "Diabetes_Suffering.pdf",
          "Diabetes_NotSuffering.pdf",
          "DiabetesDummy.pdf",
        ];
  const { userInfo, setEntries } = useContext(UserContext);
  const [values, set] = useState({}),
    [errors, flag] = useState({}),
    [file, select] = useState(null),
    [busy, lock] = useState(""),
    [result, finish] = useState(null),
    [problem, warn] = useState(""),
    [imported, mark] = useState("");
  const summary = useRef(),
    heading = useRef();
  const focus = (ref) =>
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.scrollIntoView({ block: "start" });
    });
  function reset() {
    set({});
    flag({});
    select(null);
    finish(null);
    warn("");
    mark("");
    focus(heading);
  }
  async function upload(e) {
    const item = e.target.files[0];
    e.target.value = "";
    if (!item) return;
    warn("");
    flag({});
    select(null);
    mark("");
    if (image) {
      if (!["image/jpeg", "image/png"].includes(item.type)) {
        warn("Choose a PNG or JPEG image.");
        return;
      }
      select(item);
      return;
    }
    if (item.type !== "application/pdf") {
      warn("Choose a PDF report.");
      return;
    }
    lock("Reading report…");
    set({});
    const form = new FormData();
    form.append("pdfFile", item);
    try {
      const data = await api("/api/pdf/" + type + "-scraper", form),
        mapped = fromReport(fields, data);
      if (!Object.values(mapped).some(Boolean)) throw new Error();
      set(mapped);
      mark(item.name);
      flag(validate(fields, mapped));
    } catch {
      warn(
        "Could not read this report. Check the template or enter the values manually.",
      );
    } finally {
      lock("");
    }
  }
  async function predict(e) {
    e.preventDefault();
    if (busy) return;
    if (type === "heart" && imported && !e.currentTarget.elements.reviewCodes?.checked) {
      warn("Confirm the imported heart categories before submitting.");
      e.currentTarget.elements.reviewCodes?.focus();
      return;
    }
    const issues = validate(fields, values);
    if (image && !file) issues.file = "Choose an image to analyze.";
    flag(issues);
    warn("");
    if (Object.keys(issues).length) {
      focus(summary);
      return;
    }
    lock("Analyzing…");
    try {
      let body = values;
      if (image) {
        body = new FormData();
        body.append("image", file);
      }
      const data = await api("/api/v1/predict/" + type + "-pred", body);
      const raw = image ? data.prediction : data.result;
      if (type === "lung") parseLungResult(raw);
      if (
        classify(raw) === null ||
        (!image &&
          (![0, 1, "0", "1"].includes(data.prediction) ||
            Boolean(Number(data.prediction)) !== classify(raw)))
      )
        throw new Error();
      if (userInfo.data.guest)
        setEntries((prev) => [
          {
            _id: crypto.randomUUID(),
            testType,
            result: raw,
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      finish(raw);
      focus(heading);
    } catch (err) {
      warn(
        err.status === 401
          ? "Session expired. Log in again."
          : "No result available. Check your inputs and retry.",
      );
      focus(summary);
    } finally {
      lock("");
    }
  }
  const rows = result ? details(fields, values) : [];
  const label = resultText(title, result);
  async function download() {
    lock("Preparing PDF…");
    try {
      const { downloadReport } = await import("../utils/report");
      await downloadReport(title, rows, label);
    } catch {
      warn("Could not create the report. Please try again.");
    } finally {
      lock("");
    }
  }
  const issues = Object.entries(errors).filter(([, msg]) => msg);
  return (
    <main className={"wrap section formPage " + type}>
      <Link to="/predictors" className="back">
        <FiArrowLeft />
        All predictors
      </Link>
      <div className="title">
        <span className="glyph">
          <Icon />
        </span>
        <h1 ref={heading} tabIndex="-1">
          {title} {result ? "result" : "predictor"}
        </h1>
      </div>
      {result ? (
        <section className="panel">
          <div className="sectionHead">
            <h2>Model prediction</h2>
            <strong className={"badge flag" + classify(result)}>{label}</strong>
          </div>
          <p>
            This prediction cannot confirm or rule out a condition. Review your
            results with a qualified clinician.
          </p>
          <dl>
            {rows.map(([key, val]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
          <Compare {...{ type, fields, values, file, result, title }} />
          <div className="actions">
            <button className="primary" disabled={!!busy} onClick={download}>
              <FiDownload />
              {busy || "Download report"}
            </button>
            <button className="outline" disabled={!!busy} onClick={reset}>
              <FiRefreshCw />
              New prediction
            </button>
          </div>
          {problem && <p role="alert">{problem}</p>}
        </section>
      ) : (
        <form onSubmit={predict} noValidate>
          {(problem || issues.length > 0) && (
            <div tabIndex="-1" role="alert" ref={summary}>
              {problem ||
                "Check " +
                  issues.length +
                  (issues.length === 1 ? " field" : " fields") +
                  " before continuing."}
              {issues.slice(0, 1).map(([id]) => (
                <div key={id}>
                  <a
                    href={"#" + id}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(id)?.focus();
                    }}
                  >
                    Go to{" "}
                    {fields.find((f) => f[0] === id)?.[1] || "image upload"}
                  </a>
                </div>
              ))}
            </div>
          )}
          <fieldset disabled={!!busy} className="panel">
            <div className="upload">
              <div>
                <h2>{image ? "Choose an image" : "Import a report"}</h2>
                <p>
                  {image
                    ? description + " (PNG or JPEG)."
                    : "Optional. Upload a matching PDF and review the values below."}
                </p>
              </div>
              <label className="outline picker">
                <FiUploadCloud />
                {image ? "Upload image" : "Upload PDF"}
                <input
                  id="file"
                  type="file"
                  accept={image ? "image/png,image/jpeg" : "application/pdf"}
                  onChange={upload}
                />
              </label>
            </div>
            {(file || imported) && (
              <p role="status">{file?.name || imported}</p>
            )}
            {type === "heart" && imported && (
              <label>
                <input type="checkbox" name="reviewCodes" required />
                I checked the chest pain, ECG, ST slope and thal selections.
                Report codes can differ. If unsure, do not submit.
              </label>
            )}
            {errors.file && <small className="invalid">{errors.file}</small>}
            <details>
              <summary>Download sample {image ? "images" : "reports"}</summary>
              <div className="actions">
                {files.map((name, i) => (
                  <a
                    key={name}
                    href={"/ReportTemplate/" + category + "/" + name}
                    download={type === "heart" ? ["Heart-A.pdf", "Heart-B.pdf", "Heart-Blank.pdf"][i] : true}
                  >
                    {
                      (type === "heart" ? ["Sample A", "Sample B", "Blank PDF"] : image
                        ? ["Cancerous ZIP", "Non-cancerous ZIP"]
                        : ["Positive PDF", "Negative PDF", "Blank PDF"])[i]
                    }
                  </a>
                ))}
              </div>
            </details>
            <hr />
            <h2>{image ? "Report details" : "Measurements"}</h2>
            <p>
              {image
                ? "These details appear on your report only."
                : "Complete every field. Use the codes from your report."}
            </p>
            <div className="fields">
              {fields.map(([id, name, , , , integer, choices]) => {
                const props = {
                  id,
                  name: id,
                  required: true,
                  value: values[id] ?? "",
                  "aria-invalid": !!errors[id],
                  "aria-describedby": errors[id] ? id + "-error" : undefined,
                  onChange: (e) => {
                    set({ ...values, [id]: e.target.value });
                    flag({ ...errors, [id]: null });
                  },
                };
                return (
                  <label key={id}>
                    {name}
                    {choices ? (
                      <select {...props}>
                        <option value="">Select</option>
                        {choices.map((c, i) => c && (
                          <option key={c} value={i}>
                            {c}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        {...props}
                        autoComplete="off"
                        inputMode={
                          id === "name"
                            ? "text"
                            : integer
                              ? "numeric"
                              : "decimal"
                        }
                        maxLength={id === "name" ? 70 : 16}
                      />
                    )}
                    {errors[id] && (
                      <small className="invalid" id={id + "-error"}>
                        {errors[id]}
                      </small>
                    )}
                  </label>
                );
              })}
            </div>
            <button className="primary">
              {busy || "Get prediction"} <FiArrowRight />
            </button>
          </fieldset>
        </form>
      )}
    </main>
  );
}
