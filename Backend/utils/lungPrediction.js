export function parseLungPrediction(value) {
  if (typeof value !== "string") return null;
  switch (value.trim().toLowerCase()) {
    case "non-cancerous":
      return { prediction: "non-cancerous", result: "Not suffering from Lung Cancer" };
    case "cancerous":
      return { prediction: "cancerous", result: "Suffering from Lung Cancer" };
    default:
      return null;
  }
}
