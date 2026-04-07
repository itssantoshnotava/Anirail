import express from "express";
import cors from "cors";
import { createServer as createViteServer } from "vite";
import path from "path";
import { ANIME } from "@consumet/extensions";
import stringSimilarity from "string-similarity";

const hianime = new ANIME.Hianime();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/search", async (req, res) => {
    try {
      const { query } = req.query;
      if (!query) return res.status(400).json({ error: "Query is required" });
      const results = await hianime.search(query as string);
      res.json(results);
    } catch (error) {
      console.error("Search Error:", error);
      res.status(500).json({ error: "Failed to search anime" });
    }
  });

  app.get("/api/info/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const info = await hianime.fetchAnimeInfo(id);
      res.json(info);
    } catch (error) {
      console.error("Info Error:", error);
      res.status(500).json({ error: "Failed to fetch anime info" });
    }
  });

  app.get("/api/episode/:episodeId", async (req, res) => {
    try {
      const { episodeId } = req.params;
      console.log(`Fetching sources for episode: ${episodeId}`);
      const sources = await hianime.fetchEpisodeSources(episodeId);
      
      if (!sources || !sources.sources || sources.sources.length === 0) {
        console.log("No sources found for episode:", episodeId, sources);
        return res.status(404).json({ error: "No streaming sources found" });
      }

      // Select highest quality source
      const bestSource = sources.sources.find(s => s.quality === 'default') || sources.sources[0];

      res.json({
        url: bestSource.url,
        isM3U8: bestSource.url.includes('.m3u8'),
        headers: sources.headers || {},
        sources: sources.sources
      });
    } catch (error) {
      console.error("Stream Error:", error);
      res.status(500).json({ error: "Failed to fetch streaming sources" });
    }
  });

  // ID Mapping Helper (AniList Title -> Consumet ID)
  app.post("/api/map", async (req, res) => {
    try {
      const { titles } = req.body;
      if (!titles || !Array.isArray(titles)) return res.status(400).json({ error: "Titles array is required" });

      const searchQuery = titles[0];
      const results = await hianime.search(searchQuery);

      if (!results || results.results.length === 0) {
        return res.status(404).json({ error: "No matches found in Consumet" });
      }

      const matches = results.results.map((item: any) => {
        const scores = titles.map(t => stringSimilarity.compareTwoStrings(t.toLowerCase(), item.title.toLowerCase()));
        return {
          id: item.id,
          score: Math.max(...scores)
        };
      });

      const bestMatch = matches.sort((a, b) => b.score - a.score)[0];

      if (bestMatch.score < 0.3) {
         return res.status(404).json({ error: "No confident match found" });
      }

      res.json({ consumetId: bestMatch.id });
    } catch (error) {
      console.error("Mapping Error:", error);
      res.status(500).json({ error: "Failed to map ID" });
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
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
