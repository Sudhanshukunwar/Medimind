import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
export async function downloadReport(title, rows, result) {
  const doc = await PDFDocument.create(),
    page = doc.addPage([620, 877]);
  doc.setTitle("MediMind | " + title + " report");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.07, 0.18, 0.25),
    teal = rgb(0.02, 0.36, 0.36),
    muted = rgb(0.27, 0.37, 0.43),
    pale = rgb(0.91, 0.96, 0.95);
  const block = (x, y, width, height, color) =>
    page.drawRectangle({ x, y, width, height, color });
  const draw = (text, x, y, size, color = ink, font = regular) =>
    page.drawText(text, { x, y, size, color, font });
  block(0, 787, 620, 90, teal);
  draw("MediMind", 44, 824, 26, rgb(1, 1, 1), bold);
  draw(new Date().toISOString().slice(0, 10), 478, 825, 15, rgb(1, 1, 1));
  draw(title + " report", 44, 730, 27, ink, bold);
  block(44, 640, 532, 62, pale);
  draw("Model prediction: " + result, 60, 663, 18, teal, bold);
  let y = 600;
  for (const [key, value] of rows) {
    draw(key, 45, y, 14, muted);
    try {
      const size = Math.min(15, 194 / bold.widthOfTextAtSize(value, 1));
      if (size < 10) throw new Error("Long name");
      draw(value, 375, y, size, ink, bold);
    } catch {
      // Only render unsupported names as an image. Keep the rest selectable.
      const canvas = document.createElement("canvas");
      canvas.width = 1040;
      canvas.height = 56;
      const ctx = canvas.getContext("2d");
      ctx.font = "bold 30px sans-serif";
      ctx.fillStyle = "#122f40";
      ctx.fillText(value, 0, 37, 1020);
      page.drawImage(await doc.embedPng(canvas.toDataURL()), {
        x: 45,
        y: y - 32,
        width: 520,
        height: 28,
      });
      y -= 32;
    }
    block(45, y - 11, 530, 0.65, pale);
    y -= 34;
  }
  draw("Educational use only", 44, 104, 16, teal, bold);
  draw(
    "This result cannot confirm or rule out a condition.",
    44,
    77,
    14,
    muted,
  );
  draw("Review it with a qualified clinician.", 44, 55, 14, muted);
  const url = URL.createObjectURL(
    new Blob([await doc.save()], { type: "application/pdf" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download =
    "MediMind-" + title.toLowerCase().replaceAll(" ", "-") + ".pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
