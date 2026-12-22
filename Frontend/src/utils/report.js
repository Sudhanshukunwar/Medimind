import { PDFName, PDFDocument, StandardFonts, rgb } from "pdf-lib";
export async function downloadReport(title, rows, result) {
  const response = await fetch("/Report.pdf");
  if (!response.ok) throw new Error("Report template unavailable");
  const doc = await PDFDocument.load(await response.arrayBuffer());
  const page = doc.getPage(0);
  const { height } = page.getSize();
  doc.setTitle("MediMind | " + title + " report");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const blue = rgb(0.02, 0.27, 0.62);
  // The original stationery includes demo contacts and a mail link.
  page.node.delete(PDFName.of("Annots"));
  page.drawRectangle({ x: 210, y: 51, width: 358, height: 52, color: rgb(1, 1, 1) });
  page.drawText("Sample contacts", { x: 220, y: 89, size: 10, font: bold, color: blue });
  page.drawText("hello@medimind.example", { x: 220, y: 73, size: 11, font: regular });
  page.drawText("+1 (202) 555-0147", { x: 400, y: 73, size: 11, font: regular });
  page.drawText("https://medimind-three.vercel.app", {
    x: 220, y: 56, size: 11, font: regular, color: blue,
  });
  page.drawText(title + " report", { x: 50, y: height - 180, font: bold, size: 20, color: blue });
  page.drawText(new Date().toISOString().slice(0, 10), {
    x: 50, y: height - 204, font: regular, size: 12,
  });
  let y = height - 250;
  for (const [key, value] of rows) {
    const line = key + ": " + value;
    try {
      const size = Math.min(12, 490 / regular.widthOfTextAtSize(line, 1));
      if (size < 10) throw new Error("Long name");
      page.drawText(line, { x: 50, y, size, font: regular });
    } catch {
      page.drawText(key + ":", { x: 50, y, size: 12, font: regular });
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
    y -= 20;
  }
  page.drawText("Prediction Result: " + result, { x: 50, y, size: 12, font: bold });
  page.drawText("This prediction cannot confirm or rule out a condition. Review it with a clinician.", {
    x: 50, y: y - 36, size: 11, font: regular,
  });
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
