import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  app.post("/api/generate", async (req, res) => {
    try {
      const { prompt, startImageBase64, referenceImages, config } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Server missing GEMINI_API_KEY" });
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const params: any = {
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
          numberOfVideos: 1,
          resolution: config?.resolution || '1080p',
          aspectRatio: config?.aspectRatio || '16:9'
        }
      };

      if (startImageBase64) {
        params.image = {
          imageBytes: startImageBase64.split(',')[1] || startImageBase64,
          mimeType: 'image/png'
        };
      }

      // Reference images for consistency (Assets)
      if (referenceImages && referenceImages.length > 0) {
        params.model = 'veo-3.1-generate-preview'; // Required for reference images
        params.config.referenceImages = referenceImages.slice(0, 3).map((img: string) => ({
          image: {
            imageBytes: img.split(',')[1] || img,
            mimeType: 'image/png'
          },
          referenceType: 'ASSET'
        }));
      }

      const operation = await ai.models.generateVideos(params) as any;
      const operationName = operation.name || operation.response?.name;
      
      if (!operationName) {
        return res.status(500).json({ error: "Failed to fetch operation name from GoogleGenAI" });
      }

      res.json({ operationName });
    } catch (e: any) {
      console.error("[generate api error]:", e);
      let errorMsg = e.message || "Unknown error during video generation";
      if (typeof errorMsg === 'string' && (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED'))) {
        errorMsg = "API Quota Exceeded: You have exceeded your Gemini API quota. Please check your billing details in Google AI Studio.";
      }
      res.status(500).json({ error: errorMsg });
    }
  });

  app.get("/api/status", async (req, res) => {
    try {
      const { operationName } = req.query;
      if (!operationName) {
        return res.status(400).json({ error: "operationName is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      const ai = new GoogleGenAI({ apiKey });
      
      const operation = await ai.operations.getVideosOperation({ 
        operation: { name: operationName as string } as any 
      });
      
      if (operation.done) {
        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
          return res.json({ done: true, error: "Video generation failed to return a URI." });
        }
        res.json({ done: true, downloadLink });
      } else {
        res.json({ done: false });
      }
    } catch (e: any) {
      console.error("[status api error]:", e);
      let errorMsg = e.message || "Failed to fetch status";
      if (typeof errorMsg === 'string' && (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED'))) {
        errorMsg = "API Quota Exceeded: You have exceeded your Gemini API quota. Please check your billing details in Google AI Studio.";
      }
      res.status(500).json({ error: errorMsg });
    }
  });

  app.get("/api/download", async (req, res) => {
    try {
      const { url } = req.query;
      if (!url) return res.status(400).send("No url provided");
      
      const apiKey = process.env.GEMINI_API_KEY;
      const response = await fetch(`${url}&key=${apiKey}`);
      
      if (!response.ok) {
          throw new Error(`Failed to download: ${response.statusText}`);
      }
      
      res.setHeader('Content-Type', response.headers.get('content-type') || 'video/mp4');
      const arrayBuffer = await response.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (e: any) {
      console.error("[download api error]:", e);
      res.status(500).send(e.message || "Failed to download video");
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
    // Fallback for SPA
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
