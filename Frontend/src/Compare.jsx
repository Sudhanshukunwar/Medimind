import React, { useState } from "react";
import { api } from "./context/UserContext";
import { validate } from "./utils/fields";
import { classify, resultText } from "./utils/results";

async function masked(file, position) {
  const img = await createImageBitmap(file),
    c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const pen = c.getContext("2d");
  pen.drawImage(img, 0, 0);
  img.close();
  if (position >= 0) {
    pen.fillStyle = "#888";
    pen.fillRect(
      ((position % 2) * c.width) / 2,
      (Math.floor(position / 2) * c.height) / 2,
      c.width / 2,
      c.height / 2,
    );
  }
  const f = new FormData();
  f.append(
    "image",
    await new Promise((resolve) => c.toBlob(resolve)),
    "region.png",
  );
  return f;
}
export default function Compare({ type, fields, values, file, result, title }) {
  const [index, pick] = useState(0),
    [value, change] = useState(""),
    [note, set] = useState(""),
    [busy, lock] = useState(false);
  const [id, label, , , , , options] = fields[index];
  async function run() {
    lock(true);
    set("Checking the original result…");
    const predict = async (body) => {
      const r = await api("/api/v1/predict/compare/" + type, body);
      const raw = file ? r.prediction : r.result;
      if (classify(raw) === null) throw Error();
      return raw;
    };
    try {
      const next = { ...values, [id]: value };
      if (
        !file &&
        (validate(fields, next)[id] || Number(value) === Number(values[id]))
      )
        return set("Choose a different valid value.");
      const baseline = await predict(file ? await masked(file, -1) : values);
      if (classify(baseline) !== classify(result))
        return set("The baseline did not reproduce. No comparison available.");
      const after = await predict(file ? await masked(file, index) : next);
      set(
        "Original prediction confirmed. " +
          resultText(title, result) +
          " → " +
          resultText(title, after) +
          ". " +
          (classify(after) === classify(result)
            ? "The label stayed the same in this check."
            : "The label changed in this check."),
      );
    } catch {
      set("Could not verify both predictions. Try again later.");
    } finally {
      lock(false);
    }
  }
  return (
    <details className="compare">
      <summary>Explore model sensitivity</summary>
      <p>
        {file
          ? "Cover one quarter of this image with grey. A mask can introduce artifacts and cannot locate disease."
          : "Change one measurement and compare the two model outputs."}{" "}
        This experiment cannot establish a cause or guide treatment. Running it
        sends two inputs to the prediction service.
      </p>
      <fieldset disabled={busy}>
        <label>
          {file ? "Area to mask" : "Measurement"}
          <select
            value={index}
            onChange={(e) => {
              pick(+e.target.value);
              change("");
              set("");
            }}
          >
            {(file
              ? ["Top left", "Top right", "Bottom left", "Bottom right"]
              : fields.map((f) => f[1])
            ).map((v, i) => (
              <option value={i} key={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
        {!file && (
          <label>
            {label} · original {options ? options[values[id]] : values[id]}
            {options ? (
              <select
                value={value}
                onChange={(e) => {
                  change(e.target.value);
                  set("");
                }}
              >
                <option value="">Choose</option>
                {options.map((o, i) => o && (
                  <option key={o} value={i}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                inputMode="decimal"
                value={value}
                onChange={(e) => {
                  change(e.target.value);
                  set("");
                }}
              />
            )}
          </label>
        )}
        <button className="outline" onClick={run}>
          Run comparison
        </button>
      </fieldset>
      <p role="status">{note}</p>
    </details>
  );
}
