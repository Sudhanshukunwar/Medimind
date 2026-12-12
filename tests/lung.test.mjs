import test from "node:test";
import assert from "node:assert/strict";
import { parseLungPrediction } from "../Backend/utils/lungPrediction.js";
import { parseLungResult } from "../Frontend/src/utils/lungResult.js";

for (const [label, history, className] of [
  ["non-cancerous", "Not suffering from Lung Cancer", "no-lung-disease"],
  ["cancerous", "Suffering from Lung Cancer", "lung-disease"],
]) {
  test(label + " stays consistent across history, page and report", () => {
    const response = parseLungPrediction(" " + label.toUpperCase() + "\n");
    assert.deepEqual(response, { prediction: label, result: history });
    for (const input of [response.prediction, history]) {
      assert.deepEqual(parseLungResult(input), {
        text: "Model prediction: " + label + ".",
        className,
      });
    }
  });
}

test("unknown responses cannot become a prediction", () => {
  for (const value of [null, undefined, 0, 1, 2, {}, "", "error", "possibly cancerous"]) {
    assert.equal(parseLungPrediction(value), null);
    assert.throws(() => parseLungResult(value), /Unrecognized/);
  }
});
