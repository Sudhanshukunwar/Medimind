import { normalizePrediction } from "../utils/heartLabels.js";
import { parseInputs } from "../utils/measurements.js";
import { fileURLToPath } from "url";
import { dirname } from "path";
import path from "path";
import fs from "fs";
import multer from "multer";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { parseLungPrediction } from "../utils/lungPrediction.js";
import { History } from "../models/history.model.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});
export const upload = multer({ storage: storage });

const deleteFile = (filePath) => {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.error(`Error deleting file: ${filePath}`, err);
    }
  });
};

const saveToHistory = async (userId, testType, result) => {
  try {
    if (!userId) return;
    await History.create({
      owner: userId,
      ...(testType === "Heart Disease" ? { heartLabelVersion: 2 } : {}),
      testType,
      result,
    });
    console.log(`History saved: ${testType} for user ${userId}`);
  } catch (error) {
    console.error("Database Save Failed (History):", error.message);
  }
};

// ==========================================
// Prediction Controllers (Cloud Connected)
// ==========================================

function numericPredictor(type, title) {
  return asyncHandler(async (req, res) => {
    const inputs = parseInputs(type, req.body);
    if (!inputs)
      return res
        .status(400)
        .json({ error: "Check all required measurements." });
    try {
      const response = await fetch(
        process.env.ML_API_URL + "/predict/" + type,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ data: inputs }),
        },
      );
      if (!response.ok) throw new Error();
      const prediction = normalizePrediction(
        type, await response.json(), process.env.HEART_LABEL_ENCODING,
      );
      const result =
        (Number(prediction) ? "Suffering from " : "Not suffering from ") +
        title;
      if (!req.comparison) await saveToHistory(req.user?._id, title, result);
      return res.json({ prediction: Number(prediction), result });
    } catch {
      return res
        .status(502)
        .json({ error: "Prediction unavailable. Please try again." });
    }
  });
}

const heartpred = numericPredictor("heart", "Heart Disease");
const diabetespred = numericPredictor("diabetes", "Diabetes");

const lungpred = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No image file uploaded");
  const filePath = req.file.path;

  try {
    const fileBuffer = fs.readFileSync(filePath);
    const blob = new Blob([fileBuffer], { type: req.file.mimetype });
    const formData = new FormData();
    formData.append("file", blob, req.file.originalname);

    const response = await fetch(`${process.env.ML_API_URL}/predict/lung`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      return res.status(502).json({ error: "Lung prediction service failed" });
    }

    const data = await response.json();
    const result = parseLungPrediction(data?.prediction);
    if (!result) {
      return res.status(502).json({ error: "Unexpected lung prediction" });
    }

    if (!req.comparison) await saveToHistory(req.user?._id, "Lung Cancer", result.result);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Lung prediction request failed:", error.message);
    return res.status(502).json({ error: "Lung prediction unavailable" });
  } finally {
    deleteFile(filePath);
  }
});

const breastpred = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "No image file uploaded");
  const filePath = req.file.path;

  try {
    const fileBuffer = fs.readFileSync(filePath);
    const blob = new Blob([fileBuffer], { type: req.file.mimetype });
    const formData = new FormData();

    // FIXED: Changed "formData" key to "file" to match standard ML API expectations
    formData.append("file", blob, req.file.originalname);

    const response = await fetch(`${process.env.ML_API_URL}/predict/breast`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) throw new Error("Invalid image response");
    const data = await response.json();
    const finalResult =
      typeof data?.prediction === "string"
        ? data.prediction.trim().toLowerCase()
        : "";
    if (!["cancerous", "non-cancerous"].includes(finalResult))
      throw new Error("Unknown image result");
    if (!req.comparison) await saveToHistory(req.user?._id, "Breast Cancer", finalResult);
    deleteFile(filePath);
    return res.status(200).json({ prediction: finalResult });
  } catch (error) {
    deleteFile(filePath);
    console.error("Breast Cloud Engine Error:", error);
    return res
      .status(500)
      .json({ error: "Cloud Prediction failed", details: error.message });
  }
});

export { heartpred, diabetespred, lungpred, breastpred };
