import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  let ai: GoogleGenAI;
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } catch (err) {
    console.error("Failed to initialize Gemini API. Make sure GEMINI_API_KEY is set.", err);
  }

  // --- API Routes ---

  // 1. General Chat Assistant
  app.post("/api/chat", async (req, res) => {
    try {
      if (!ai) throw new Error("Gemini API not initialized");
      
      const { messages } = req.body; // Expects [{ role: 'user' | 'model', content: string }]
      
      // Convert to Gemini format
      const contents = messages.map((m: any) => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContentStream({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction: "You are a helpful college professor and technical guide. You assist students primarily with Python, Machine Learning, Data Analytics, and project documentation. Always provide clear, academic, and practical guidance. Use Markdown to format code and lists.",
        }
      });

      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      for await (const chunk of response) {
        if (chunk.text) {
          res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
        }
      }
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  // 2. Project Idea Generator
  app.post("/api/generate-idea", async (req, res) => {
    try {
      if (!ai) throw new Error("Gemini API not initialized");
      const { domains, level } = req.body;
      
      const prompt = `Generate 3 innovative and realistic college project ideas centered around ${domains.length > 0 ? domains.join(", ") : "Python, Machine Learning, and Data Analytics"}. The target level is ${level} (e.g., mini-project, final-year project). 
      For each project idea, provide:
      1. Project Title
      2. Problem Statement
      3. Key Technologies (frameworks, libs)
      4. Brief Methodology
      5. Expected Outcome
      Format the response using clear Markdown with headings for each idea.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      res.json({ result: response.text });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  // 3. Documentation Helper
  app.post("/api/generate-docs", async (req, res) => {
    try {
      if (!ai) throw new Error("Gemini API not initialized");
      const { projectName, description, docType } = req.body;
      
      let prompt = "";
      if (docType === "readme") {
        prompt = `Generate a comprehensive professional README.md for the following project:
        Name: ${projectName}
        Description: ${description}
        It should include sections for: Overview, Features, Prerequisites, Installation, Usage, and License.`;
      } else {
        prompt = `Generate a comprehensive final-year / academic project report outline and introduction for the following project.
        Name: ${projectName}
        Description: ${description}
        It should outline the full index (Abstract, Intro, Literature Review, Methodology, etc.) and write a compelling 2-paragraph Abstract.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      res.json({ result: response.text });
    } catch (err: any) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
