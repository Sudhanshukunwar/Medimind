import test from "node:test";
import assert from "node:assert/strict";
import { parseInputs } from "../Backend/utils/measurements.js";
import {
  heart,
  diabetes,
  details,
  fromReport,
  validate,
} from "../Frontend/src/utils/fields.js";
import { resultText, classify } from "../Frontend/src/utils/results.js";
for (const [type, fields, values] of [
  ["heart", heart, [63, 1, 3, 145, 233, 1, 0, 150, 0, 2.3, 0, 0, 1]],
  ["diabetes", diabetes, [1, 85, 66, 29, 0, 26.6, 0.351, 31]],
]) {
  test(type + " preserves feature order and legitimate zero values", () => {
    const body = Object.fromEntries(
      fields.map(([id], i) => [id, String(values[i])]),
    );
    assert.deepEqual(parseInputs(type, body), values);
    assert.deepEqual(validate(fields, body), {});
    assert.equal(parseInputs(type, {}), null);
    for (const [id] of fields) {
      for (const invalid of [
        null,
        undefined,
        "",
        " ",
        "not a number",
        false,
        [],
        Infinity,
      ]) {
        assert.equal(parseInputs(type, { ...body, [id]: invalid }), null);
      }
      assert.ok(validate(fields, { ...body, [id]: " " })[id]);
    }
  });
}
test("PDF and manual binary inputs have identical labels", () => {
  for (const n of [0, 1]) {
    const data = fromReport(heart, {
      Sex: n,
      "Fasting blood sugar > 120 mg/dl": n ? "Yes" : "No",
      "Exercise Induced Angina": String(n),
    });
    const rows = details(heart, data);
    assert.equal(rows[1][1], n ? "Male" : "Female");
    assert.equal(rows[5][1], n ? "Yes" : "No");
    assert.equal(rows[8][1], n ? "Yes" : "No");
  }
  assert.equal(fromReport(heart, {}).p6, "");
});
test("cancer and legacy history labels are explicit", () => {
  for (const [value, flag] of [
    ["cancerous", true],
    ["non-cancerous", false],
    ["Suffering from Lung Cancer", true],
    ["Not suffering from Lung Cancer", false],
    ["Prediction Error", null],
  ]) {
    assert.equal(classify(value), flag);
    assert.equal(
      resultText("Breast Cancer", value),
      flag === null ? "Unavailable" : flag ? "Cancerous" : "Non-cancerous",
    );
  }
});
