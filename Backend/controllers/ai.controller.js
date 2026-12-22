import { GoogleGenerativeAI } from "@google/generative-ai";
import { medicalAnswer } from "../utils/medicalChat.js";

export async function chatWithAI(req, res) {
  const message = req.body?.message;
  if (typeof message !== "string" || !message.trim() || message.length > 1600)
    return res.status(400).json({ error: "Enter a question up to 1600 characters." });
  try {
    const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const reply = await medicalAnswer(message.trim(), async (systemInstruction, prompt) => {
      const model = client.getGenerativeModel({
        model: "gemini-2.5-flash",
        systemInstruction,
        generationConfig: { temperature: 0.1 },
      });
      const result = await model.generateContent(prompt, { timeout: 30000 });
      return result.response.text().trim();
    });
    res.json({ reply });
  } catch {
    res.status(503).json({ error: "MediBot is temporarily unavailable." });
  }
}
