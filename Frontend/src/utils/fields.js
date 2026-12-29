// API field, visible label, report key, minimum, maximum, integer, choices
export const heart = [
  ["p1", "Age (years)", "Age", 1, null, true],
  ["p2", "Sex", "Sex", 0, 1, true, ["Female", "Male"]],
  ["p3", "Chest pain type", "Chest pain type", 0, 3, true, ["Asymptomatic", "Atypical angina", "Non-anginal pain", "Typical angina"]],
  ["p4", "Resting blood pressure (mmHg)", "Resting blood pressure", 1],
  ["p5", "Serum cholesterol (mg/dL)", "Serum cholesterol in mg/dl", 1],
  [
    "p6",
    "Fasting blood sugar above 120 mg/dL",
    "Fasting blood sugar > 120 mg/dl",
    0,
    1,
    true,
    ["No", "Yes"],
  ],
  [
    "p7",
    "Resting ECG",
    "Resting Electrocardiographic Results",
    0,
    2,
    true,
    ["Left ventricular hypertrophy", "Normal", "ST-T abnormality"],
  ],
  ["p8", "Maximum heart rate (bpm)", "Maximum Heart Rate Achieved", 1],
  [
    "p9",
    "Exercise-induced angina",
    "Exercise Induced Angina",
    0,
    1,
    true,
    ["No", "Yes"],
  ],
  ["p10", "ST depression (old peak)", "Old peak", null],
  [
    "p11",
    "ST slope",
    "Slope of the peak exercise ST Segment",
    0,
    2,
    true,
    ["Downsloping", "Flat", "Upsloping"],
  ],
  [
    "p12",
    "Major vessels (0–3)",
    "Number of major vessels (0-3) colored by fluoroscopy",
    0,
    3,
    true,
  ],
  [
    "p13",
    "Thal stress test",
    "Thal (Thallium Stress Test Result)",
    1,
    3,
    true,
    [null, "Fixed defect", "Normal", "Reversible defect"],
  ],
];
export const diabetes = [
  ["pregnancies", "Number of pregnancies", "Pregnancies", 0, null, true],
  ["glucose", "Glucose (mg/dL)", "Glucose", 1],
  ["bloodPressure", "Blood pressure (mmHg)", "BloodPressure", 1],
  ["skinThickness", "Skin thickness (mm)", "SkinThickness", 0],
  ["insulin", "Insulin (µU/mL)", "Insulin", 0],
  ["bmi", "Body mass index (BMI)", "BMI", 0.01],
  [
    "diabetesPedigreeFunction",
    "Diabetes pedigree function",
    "DiabetesPedigreeFunction",
    0,
  ],
  ["age", "Age (years)", "Age", 1, null, true],
];
export const imageFields = [
  ["name", "Name for the report"],
  ["age", "Age (years)", "Age", 1, null, true],
  ["gender", "Gender", null, 0, 1, true, ["Female", "Male"]],
];
export function validate(fields, values) {
  const errors = {};
  for (const [id, label, , min, max, integer, options] of fields) {
    const v = String(values[id] ?? "").trim(),
      n = Number(v);
    if (!v) errors[id] = "Complete this field.";
    else if (id === "name") continue;
    else if (
      !/^-?(?:\d+\.?\d*|\.\d+)$/.test(v) ||
      !Number.isFinite(n) ||
      (integer && !Number.isInteger(n))
    )
      errors[id] = integer ? "Enter a whole number." : "Enter a number.";
    else if ((min != null && n < min) || (max != null && n > max))
      errors[id] = options
        ? "Select an option."
        : max == null
          ? "Enter at least " + min + "."
          : "Enter a value from " + min + " to " + max + ".";
  }
  return errors;
}
export function fromReport(fields, data) {
  return Object.fromEntries(
    fields.map(([id, , key, , , , options]) => {
      let value = String(data[key] ?? "").trim();
      if (options) {
        const i = options.findIndex(
          (o) => o?.toLowerCase() === value.toLowerCase(),
        );
        value = i >= 0 ? String(i) : /^\d+$/.test(value) && options[Number(value)] ? String(Number(value)) : "";
      }
      return [id, value];
    }),
  );
}
export function details(fields, values) {
  return fields.map(([id, label, , , , , options]) => [
    label,
    options ? options[Number(values[id])] : String(values[id]).trim(),
  ]);
}
