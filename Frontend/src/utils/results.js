export function classify(value) {
  const label = String(value).trim().toLowerCase();
  if (label === "non-cancerous" || label.startsWith("not suffering from "))
    return false;
  if (label === "cancerous" || label.startsWith("suffering from ")) return true;
  return null;
}
export function resultText(title, value) {
  const positive = classify(value);
  if (positive === null) return "Unavailable";
  if (title.toLowerCase().includes("cancer"))
    return positive ? "Cancerous" : "Non-cancerous";
  return positive ? "Positive" : "Negative";
}
