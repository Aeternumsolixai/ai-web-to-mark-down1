import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import * as cheerio from "cheerio";
import TurndownService from "turndown";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Route: The Conversion Endpoint
  app.get("/api/convert", async (req, res) => {
    const url = req.query.url as string;

    if (!url) {
      return res.status(400).json({
        status: "error",
        detail: "The 'url' query parameter is required."
      });
    }

    try {
      // 1. Fetch content with a standard User-Agent
      const response = await axios.get(url, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36"
        },
        timeout: 10000
      });

      // 2. Parse and Clean HTML using Cheerio
      const $ = cheerio.load(response.data);
      
      // Remove unnecessary tags that waste AI tokens
      $("script, style, nav, footer, header").remove();

      // 3. Convert to Markdown using Turndown
      const turndownService = new TurndownService({
        headingStyle: "atx",
        codeBlockStyle: "fenced"
      });

      // Remove images as requested
      turndownService.addRule('remove-images', {
        filter: ['img'],
        replacement: () => ''
      });

      const markdownText = turndownService.turndown($.html());

      res.json({
        status: "success",
        source_url: url,
        markdown_text: markdownText.trim()
      });

    } catch (error: any) {
      console.error("Scraping error:", error.message);
      res.status(400).json({
        status: "error",
        detail: `Failed to reach or process URL: ${error.message}`
      });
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
