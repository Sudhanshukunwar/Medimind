const diabetes = [
  "pregnancies",
  "glucose",
  "bloodPressure",
  "skinThickness",
  "insulin",
  "bmi",
  "diabetesPedigreeFunction",
  "age",
];
const heart = Array.from({ length: 13 }, (_, i) => "p" + (i + 1));
const codes = { p2: 1, p3: 3, p6: 1, p7: 2, p9: 1, p11: 2, p12: 3, p13: 3 };
const aliases = {
  p2: { male: 1, female: 0 },
  p6: { yes: 1, no: 0 },
  p9: { yes: 1, no: 0 },
};

export function parseInputs(type, body) {
  const data = [];
  for (const key of type === "heart" ? heart : diabetes) {
    let v = body?.[key];
    if (typeof v === "string") {
      v = v.trim().toLowerCase();
      if (Object.hasOwn(aliases[key] || {}, v)) v = aliases[key][v];
      if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(v)) return null;
      v = Number(v);
    }
    if (!Number.isFinite(v) || (v < 0 && key !== "p10")) return null;
    if (["age", "p1", "pregnancies"].includes(key) && !Number.isInteger(v))
      return null;
    if (
      [
        "age",
        "p1",
        "p4",
        "p5",
        "p8",
        "glucose",
        "bloodPressure",
        "bmi",
      ].includes(key) &&
      v < (key === "bmi" ? 0.01 : 1)
    )
      return null;
    if (Object.hasOwn(codes, key) && (!Number.isInteger(v) || v > codes[key]))
      return null;
    if (key === "p13" && v === 0) return null;
    data.push(v);
  }
  return data;
}
