import test from "node:test";
import assert from "node:assert/strict";
import { normalizePrediction, readableHistory } from "../Backend/utils/heartLabels.js";
import { resultText } from "../Frontend/src/utils/results.js";

test("heart labels normalize once, diabetes is unchanged", () => {
  for (const bit of [0,1,"0","1"]) {
    const legacy = {prediction:bit};
    assert.equal(normalizePrediction("heart", legacy, "one-means-absent"), 1-Number(bit));
    assert.equal(normalizePrediction("heart", {...legacy,labelEncoding:"one-means-present"}, "one-means-absent"), Number(bit));
    assert.equal(normalizePrediction("diabetes",legacy,"one-means-absent"), Number(bit));
  }
  assert.throws(()=>normalizePrediction("heart",{prediction:1}));
  assert.throws(()=>normalizePrediction("heart",{prediction:0,labelEncoding:"bad"},"one-means-absent"));
  for (const prediction of [null, true, -1, 2, "", "false"]) {
    assert.throws(()=>normalizePrediction("heart",{prediction},"one-means-absent"));
  }
});
test("old heart records are flagged without rewriting stored history",()=>{
  const original={testType:"Heart Disease", result:"Suffering from Heart Disease"};
  const flagged=readableHistory(original);
  assert.equal(resultText(original.testType,flagged.result),"Unavailable");
  assert.equal(readableHistory({...original,heartLabelVersion:2}).result,original.result);
  assert.equal(readableHistory({...original,testType:"Diabetes"}).result,original.result);
});

import { parseInputs } from "../Backend/utils/measurements.js";
import { heart, fromReport, details, validate } from "../Frontend/src/utils/fields.js";

test("heart categories use the trained encoding for PDF and manual inputs", () => {
  const record = Object.fromEntries(heart.map(([id],i)=>[id,String([63,1,3,145,233,1,0,150,0,2.3,0,0,1][i])]));
  const imported = fromReport(heart,Object.fromEntries(heart.map(([id,,key])=>[key,record[id]])));
  assert.deepEqual(imported,record);
  const rows = details(heart,imported);
  assert.equal(rows[2][1],"Typical angina");
  assert.equal(rows[6][1],"Left ventricular hypertrophy");
  assert.equal(rows[10][1],"Downsloping");
  assert.equal(rows[12][1],"Fixed defect");
  assert.deepEqual(validate(heart,imported),{});
  assert.ok(parseInputs("heart",imported));
  for (const [key,value] of [["p3",4],["p11",3],["p13",0],["p13",7]]) {
    const invalid = {...record,[key]:String(value)};
    assert.ok(validate(heart,invalid)[key]);
    assert.equal(parseInputs("heart",invalid),null);
  }
});
