import { classify } from "./results.js";

const questions = {
  "Heart Disease": "Ask how your blood pressure, cholesterol and symptoms affect your heart risk.",
  Diabetes: "Ask whether a blood glucose or A1C test would help clarify your result.",
  "Lung Cancer": "Ask a clinician to review the original CT scan and radiology report with you.",
  "Breast Cancer": "Ask your clinician to explain the original pathology report and any follow-up."
};

export function explainLatest(entries) {
  const latest = entries?.[0];
  if (!latest) return "No results yet. Choose a predictor to get started.";
  const { testType, result } = latest;
  const positive = classify(result);
  if (!Object.hasOwn(questions, testType) || positive === null)
    return "I can’t interpret this result. Review the original report with a clinician.";
  const next = positive
    ? "This is not a diagnosis. Arrange a prompt review with a clinician."
    : "A negative prediction cannot rule out illness. Seek care for persistent or worsening symptoms.";
  return "Your latest " + testType + " prediction was " + (positive ? "positive. " : "negative. ") + next + " " + questions[testType];
}
