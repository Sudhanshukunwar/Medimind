export function readings(raw) {
  const result = {};
  const clean = raw
    .replace(
      /(glucose|blood sugar|fbs|rbs)\s*\(mg\s*\/\s*dl\)\s*[:=]?\s*(\d+(?:\.\d+)?)/gi,
      "$1 $2 mg/dL",
    )
    .replace(/\s+/g, " ");
  const patterns = {
    glucose:
      /(?:glucose|blood sugar|fbs|rbs)(?:\s*\((?:fasting|random|mg\/dl)\))?[\s:=–-]*(\d{2,3}(?:\.\d+)?)\s*mg\s*\/\s*dl/i,
    bmi: /(?:body mass index(?:\s*\(bmi\))?|\bbmi\b)[\s:=–-]*(\d{1,2}(?:\.\d+)?)/i,
    weight: /\bweight[\s:=–-]*(\d{1,3}(?:\.\d+)?)\s*kg/i,
    pulse: /\b(?:pulse|heart rate)[\s:=–-]*(\d{2,3})\s*(?:bpm|\/min)/i,
  };
  for (const [key, pattern] of Object.entries(patterns)) {
    const m = clean.match(pattern);
    if (m) result[key] = m[1];
  }
  const bp = clean.match(
    /\b(?:BP|blood pressure)[\s:=–-]*(\d{2,3})\s*\/\s*(\d{2,3})/i,
  );
  if (bp) {
    result.sys = bp[1];
    result.dia = bp[2];
  }
  return result;
}
export async function scan(file, status) {
  if (file.size > 12000000) throw Error("Choose a file under 12 MB.");
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  let worker, pdf;
  async function ocr() {
    if (!worker) {
      status("Starting English OCR…");
      const { createWorker } = await import("tesseract.js");
      const base = location.origin + "/ocr";
      worker = await createWorker("eng", 1, {
        workerPath: base + "/worker.min.js",
        corePath: base + "/tesseract-core-lstm.wasm.js",
        langPath: base,
      });
    }
    return (await worker.recognize(canvas)).data.text;
  }
  try {
    if (file.type === "application/pdf") {
      const lib = await import("pdfjs-dist");
      lib.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).href;
      pdf = await lib.getDocument({
        data: await file.arrayBuffer(),
        isEvalSupported: false,
      }).promise;
      let text = "";
      for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
        status("Reading page " + i);
        const page = await pdf.getPage(i);
        let line = (await page.getTextContent()).items
          .map((x) => x.str)
          .join(" ");
        if (!Object.keys(readings(line)).length) {
          const v = page.getViewport({
            scale: 1900 / Math.max(page.view[2], page.view[3]),
          });
          canvas.width = v.width;
          canvas.height = v.height;
          await page.render({ canvasContext: ctx, viewport: v }).promise;
          line += "\n" + (await ocr());
        }
        text += line + "\n";
      }
      return text;
    }
    const image = await createImageBitmap(file);
    const scale = Math.min(2, 2100 / Math.max(image.width, image.height));
    canvas.width = image.width * scale;
    canvas.height = image.height * scale;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    return await ocr();
  } finally {
    await worker?.terminate();
    await pdf?.destroy();
  }
}
