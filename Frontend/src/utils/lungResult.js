// Accept the previous Render response during independent frontend/backend deployments.
export function parseLungResult(value) {
  switch (typeof value === "string" && value.trim().toLowerCase()) {
    case "non-cancerous":
    case "not suffering from lung cancer":
      return { text: "Model prediction: non-cancerous.", className: "no-lung-disease" };
    case "cancerous":
    case "suffering from lung cancer":
      return { text: "Model prediction: cancerous.", className: "lung-disease" };
    default:
      throw new Error("Unrecognized lung prediction");
  }
}
