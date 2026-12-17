// src/check-gemini.js
import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const model = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
try {
  const r = await ai.models.generateContent({ model, contents: "Trả lời đúng một từ: xin chào" });
  console.log("✔ Gọi model thành công:", r.text?.slice(0, 80));
} catch (e) {
  console.log("✘ Thất bại:", e?.status, String(e?.message).slice(0, 300));
}