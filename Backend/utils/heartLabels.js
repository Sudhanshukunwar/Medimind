// The audited legacy Cleveland classifier uses 1 for absence.
// Require a contract for unversioned engines. New engines can declare it directly.
export function normalizePrediction(type, payload, legacyEncoding) {
  const { prediction, labelEncoding } = payload;
  if (![0, 1, "0", "1"].includes(prediction)) throw new Error("Invalid prediction");
  const bit = Number(prediction);
  if (type === "diabetes") return bit;
  if (type !== "heart") throw new Error("Unknown model");
  const encoding = labelEncoding === undefined ? legacyEncoding : labelEncoding;
  if (encoding === "one-means-absent") return 1 - bit;
  if (encoding === "one-means-present") return bit;
  throw new Error("Unverified heart label encoding");
}

export function readableHistory(row) {
  if (row.testType !== "Heart Disease" || row.heartLabelVersion === 2) return row;
  return { ...row, result: "Unverified heart result. Repeat the assessment." };
}
