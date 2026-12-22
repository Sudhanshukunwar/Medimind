import test from "node:test";
import assert from "node:assert/strict";
import { medicalAnswer, refusal, urgent } from "../Backend/utils/medicalChat.js";
import { explainLatest } from "../Frontend/src/utils/explainLatest.js";

test("urgent and clear off-topic messages bypass provider", async () => {
  assert.equal(await medicalAnswer("I cannot breathe"), urgent);
  assert.equal(await medicalAnswer("write a poem about diabetes"), refusal);
});
test("independent review must explicitly allow an answer", async () => {
  for (const verdict of ["ALLOW", "BLOCK", "unknown"]) {
    const replies = ["health answer", verdict];
    assert.equal(await medicalAnswer("What is blood pressure?", async () => replies.shift()),
      verdict === "ALLOW" ? "health answer" : refusal);
  }
});
test("latest prediction explanation distinguishes negative and unknown results", () => {
  const explain = result => explainLatest([{ testType: "Lung Cancer", result }]);
  assert.match(explain("non-cancerous"), /negative/);
  assert.match(explain("cancerous"), /positive/);
  assert.match(explain("error"), /can’t interpret/);
  assert.match(explainLatest([]), /No results/);
});
