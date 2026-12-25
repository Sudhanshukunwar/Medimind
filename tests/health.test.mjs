import { test } from "node:test";
import assert from "node:assert/strict";
import { readings } from "../Frontend/src/utils/scan.js";
import { calendar } from "../Frontend/src/utils/calendar.js";
test("recognizes units on either side of glucose and separates BP", () => {
  assert.deepEqual(readings("Glucose (mg/dL): 148 BP 116/80 BMI: 33.6"), {
    glucose: "148",
    sys: "116",
    dia: "80",
    bmi: "33.6",
  });
  assert.equal(readings("Glucose: 97 mg/dL").glucose, "97");
  assert.equal(readings("Glucose: 6.2 mmol/L").glucose, undefined);
});
test("daily calendar contains an alarm and no medication name", () => {
  const v = decodeURIComponent(
    calendar({ title: "Private", time: "10:30", id: "sample" }),
  );
  assert.match(v, /FREQ=DAILY/);
  assert.match(v, /BEGIN:VALARM/);
  assert.doesNotMatch(v, /Private/);
});
