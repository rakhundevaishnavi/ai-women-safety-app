import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with named parameters
const apiKey = process.env.GEMINI_API_KEY || "";
const ai = apiKey
  ? new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// AI Chat Route for the AI Safety Assistant Screen
app.post("/api/chat", async (req, res) => {
  try {
    const { prompt, history } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "No prompt provided" });
    }

    if (!ai) {
      return res.json({
        text: "My AI Guidance backend is offline (no GEMINI_API_KEY detected in secrets). Here is the offline checklist:\n\n1. Lock your doors and scan exits.\n2. Keep your key in pocket or fist.\n3. Head to the nearest well-lit public space, hospital or transit terminal.\n4. Hold Suraksha Shield's SOS or activate Speech Recognition right away."
      });
    }

    // Call Gemini with safe, localized safety context
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are the AI Safety Pilot for 'Suraksha Shield', an advanced women safety application. Answer user safety questions and coordinate support with a direct, ultra-practical, calm, and reassuring voice. Focus on tactical spatial moves, physical security locks, self-defense tactics, escape strategy, and emergency procedures in India or worldwide. Do not write excessively lengthy essays. Keep guidelines compact and structured with bullet points. If there is immediate threat, instruct them to sound the Loud siren, or dial 112 (Cops) instantly."
      }
    });

    const outputText = response.text || "No response generated.";
    res.json({ text: outputText });
  } catch (error: any) {
    console.error("Gemini route error:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Setup Vite Dev Server / Static production files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Suraksha Shield Server running on http://localhost:${PORT}`);
  });
}

startServer();
