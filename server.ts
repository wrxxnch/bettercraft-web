import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fetch from "node-fetch";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Route to proxy the game zip from GitHub to avoid CORS issues
  app.get("/api/game-zip", async (req, res) => {
    const GAME_ZIP_URL = 'https://github.com/wrxxnch/luanti-bettercraft/archive/refs/heads/main.zip';
    try {
      const response = await fetch(GAME_ZIP_URL);
      if (!response.ok) throw new Error(`Failed to fetch zip: ${response.statusText}`);
      
      // Set headers to proxy the content
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="bettercraft.zip"');
      res.setHeader('Access-Control-Allow-Origin', '*'); // Allow CORS for this endpoint
      
      // Stream the response
      response.body.pipe(res);
    } catch (error) {
      console.error('Proxy Error:', error);
      res.status(500).json({ error: 'Failed to proxy game zip' });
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
