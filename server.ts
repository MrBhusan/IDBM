/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import {
  initDB,
  registerUser,
  loginUser,
  getMovies,
  getMovieById,
  addMovie,
  updateMovie,
  deleteMovie,
  resetDataset,
  getFavorites,
  toggleFavorite,
  getWatchlist,
  toggleWatchlist,
  getRecentlyViewed,
  addToRecentlyViewed,
  syncFirebaseUser
} from "./server/db.js";
import { getRecommendations } from "./server/recommendation.js";
import { parseQueryWithAI } from "./server/ai_search.js";
import { Movie } from "./src/types.js";
import { getOrFetchMovieTrailer } from "./server/youtube_service.js";

// Load environment variables
dotenv.config();

// Initialize the Database
initDB();

const app = express();
const PORT = 3000;

app.use(express.json());

/* API Routes */

// Healthcheck
app.get("/api/health", (req, res) => {
  res.json({ status: "active", uptime: process.uptime() });
});

// Authentication
app.post("/api/auth/register", (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    res.status(400).json({ error: "Username, email, and password are required fields" });
    return;
  }
  try {
    const user = registerUser(username, email, password);
    res.status(201).json({ user });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { usernameOrEmail, password } = req.body;
  if (!usernameOrEmail || !password) {
    res.status(400).json({ error: "Username/Email and password are required" });
    return;
  }
  try {
    const user = loginUser(usernameOrEmail, password);
    res.status(200).json({ user });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

app.post("/api/auth/firebase-sync", (req, res) => {
  const { id, username, email } = req.body;
  if (!id || !email) {
    res.status(400).json({ error: "User ID and Email are required for Firebase synchronization" });
    return;
  }
  try {
    const user = syncFirebaseUser(id, username || email.split("@")[0], email);
    res.status(200).json({ user });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Movie Filtering and Retrieval
app.get("/api/movies", (req, res) => {
  try {
    const allMovies = getMovies();
    const { genre, ratingMin, yearMin, yearMax, language, country, query, sortBy, sortOrder } = req.query;

    let filtered = [...allMovies];

    // Genre Filter
    if (genre) {
      const gStr = String(genre).toLowerCase();
      filtered = filtered.filter((m) =>
        m.genre.toLowerCase().split(",").map((s) => s.trim()).includes(gStr)
      );
    }

    // Rating Filter
    if (ratingMin) {
      const min = parseFloat(String(ratingMin));
      if (!isNaN(min)) {
        filtered = filtered.filter((m) => m.rating >= min);
      }
    }

    // Year Min Filter
    if (yearMin) {
      const min = parseInt(String(yearMin), 10);
      if (!isNaN(min)) {
        filtered = filtered.filter((m) => m.year >= min);
      }
    }

    // Year Max Filter
    if (yearMax) {
      const max = parseInt(String(yearMax), 10);
      if (!isNaN(max)) {
        filtered = filtered.filter((m) => m.year <= max);
      }
    }

    // Language Filter
    if (language) {
      const langStr = String(language).toLowerCase().trim();
      filtered = filtered.filter((m) => m.language.toLowerCase().trim() === langStr);
    }

    // Country Filter
    if (country) {
      const cStr = String(country).toLowerCase().trim();
      filtered = filtered.filter((m) => m.country.toLowerCase().trim().includes(cStr));
    }

    // Natural Query Filter (Match details in title, cast, description, director)
    if (query) {
      const qStr = String(query).toLowerCase().trim();
      filtered = filtered.filter(
        (m) =>
          m.title.toLowerCase().includes(qStr) ||
          m.description.toLowerCase().includes(qStr) ||
          m.genre.toLowerCase().includes(qStr) ||
          m.cast.toLowerCase().includes(qStr) ||
          m.director.toLowerCase().includes(qStr)
      );
    }

    // Sort order
    const order = String(sortOrder || "desc").toLowerCase() === "asc" ? 1 : -1;

    if (sortBy) {
      const sField = String(sortBy);
      filtered.sort((a, b) => {
        let fieldA = (a as any)[sField];
        let fieldB = (b as any)[sField];

        if (typeof fieldA === "string") {
          return fieldA.localeCompare(fieldB) * order;
        } else {
          return ((fieldA || 0) - (fieldB || 0)) * order;
        }
      });
    } else {
      // Default: sort by rating descending and popularity (votes)
      filtered.sort((a, b) => {
        if (b.rating !== a.rating) {
          return b.rating - a.rating;
        }
        return b.votes - a.votes;
      });
    }

    res.json(filtered);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Specific Movie Details
app.get("/api/movies/:id", (req, res) => {
  try {
    const movie = getMovieById(req.params.id);
    if (!movie) {
      res.status(404).json({ error: "Movie not found" });
      return;
    }
    res.json(movie);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Specific Movie Trailer URL (Fetches and caches if missing)
app.get("/api/movies/:id/trailer", async (req, res) => {
  try {
    const movie = getMovieById(req.params.id);
    if (!movie) {
      res.status(404).json({ error: "Movie not found" });
      return;
    }
    
    // Call our fetch trailer utility
    const trailerUrl = await getOrFetchMovieTrailer(movie);
    res.json({ trailer_url: trailerUrl || "" });
  } catch (err: any) {
    console.error("Error retrieving trailer:", err);
    res.json({ trailer_url: "" }); // Never crash
  }
});

// Admin Operations
app.post("/api/movies", (req, res) => {
  try {
    const newMovie = addMovie(req.body);
    res.status(201).json(newMovie);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/movies/:id", (req, res) => {
  try {
    const updated = updateMovie(req.params.id, req.body);
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/movies/:id", (req, res) => {
  try {
    deleteMovie(req.params.id);
    res.json({ success: true, message: "Movie successfully deleted" });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/movies/reset", (req, res) => {
  try {
    resetDataset();
    res.json({ success: true, message: "Dataset successfully hard-reset to initial curated list" });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Content-Based Recommendations Recommendation Engine Endpoint
app.get("/api/movies/recommend/:id", (req, res) => {
  try {
    const movies = getMovies();
    const recommendations = getRecommendations(req.params.id, movies, 6);
    res.json(recommendations);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// User Favorites List
app.get("/api/user/favorites", (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    res.status(400).json({ error: "userId is required" });
    return;
  }
  res.json(getFavorites(String(userId)));
});

app.post("/api/user/favorites", (req, res) => {
  const { userId, movieId } = req.body;
  if (!userId || !movieId) {
    res.status(400).json({ error: "userId and movieId are required" });
    return;
  }
  const added = toggleFavorite(String(userId), String(movieId));
  res.json({ success: true, action: added ? "added" : "removed" });
});

// User Watchlist List
app.get("/api/user/watchlist", (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    res.status(400).json({ error: "userId is required" });
    return;
  }
  res.json(getWatchlist(String(userId)));
});

app.post("/api/user/watchlist", (req, res) => {
  const { userId, movieId } = req.body;
  if (!userId || !movieId) {
    res.status(400).json({ error: "userId and movieId are required" });
    return;
  }
  const added = toggleWatchlist(String(userId), String(movieId));
  res.json({ success: true, action: added ? "added" : "removed" });
});

// User Recently Viewed List
app.get("/api/user/recently-viewed", (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    res.status(400).json({ error: "userId is required" });
    return;
  }
  res.json(getRecentlyViewed(String(userId)));
});

app.post("/api/user/recently-viewed", (req, res) => {
  const { userId, movieId } = req.body;
  if (!userId || !movieId) {
    res.status(400).json({ error: "userId and movieId are required" });
    return;
  }
  addToRecentlyViewed(String(userId), String(movieId));
  res.json({ success: true, message: "added to recently viewed cache" });
});

// AI Search Parsing
app.post("/api/search/ai", async (req, res) => {
  const { query } = req.body;
  if (!query) {
    res.status(400).json({ error: "query string is required" });
    return;
  }
  try {
    const filters = await parseQueryWithAI(query);
    res.json({ success: true, filters });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Visual Analytics Stats
app.get("/api/dashboard/stats", (req, res) => {
  try {
    const movies = getMovies();

    // 1. Genre Distribution Chart Data
    const genreDistribution: { [genre: string]: number } = {};
    // 2. Language Distribution
    const languageDistribution: { [lang: string]: number } = {};
    // 3. Movies per Year Trend
    const moviesPerYearMap: { [year: number]: number } = {};

    // Extra insights indicators
    let ratingSum = 0;
    let runtimeSum = 0;
    let validRuntimeCount = 0;
    let eraCount = 0;
    const directorMap: { [name: string]: number } = {};
    const genreRatingsMap: { [genre: string]: number[] } = {};

    movies.forEach((m) => {
      // Split genres
      m.genre.split(",").forEach((g) => {
        const key = g.trim();
        genreDistribution[key] = (genreDistribution[key] || 0) + 1;
        
        if (!genreRatingsMap[key]) {
          genreRatingsMap[key] = [];
        }
        genreRatingsMap[key].push(m.rating);
      });

      // Languages
      const lang = m.language.trim();
      languageDistribution[lang] = (languageDistribution[lang] || 0) + 1;

      // Releases by Year
      moviesPerYearMap[m.year] = (moviesPerYearMap[m.year] || 0) + 1;

      // Sums for extra analytical values
      ratingSum += m.rating;
      if (m.runtime && m.runtime > 0) {
        runtimeSum += m.runtime;
        validRuntimeCount++;
      }
      if (m.year >= 2016 && m.year <= 2026) {
        eraCount++;
      }
      if (m.director && m.director.trim() && m.director.trim() !== "Unknown") {
        const dNames = m.director.split(",").map(d => d.trim());
        dNames.forEach(dName => {
          if (dName) {
            directorMap[dName] = (directorMap[dName] || 0) + 1;
          }
        });
      }
    });

    const moviesPerYear = Object.keys(moviesPerYearMap)
      .map((yearStr) => ({
        year: parseInt(yearStr, 10),
        count: moviesPerYearMap[parseInt(yearStr, 10)],
      }))
      .sort((a, b) => a.year - b.year);

    // 4. Rating Distribution Chart Buckets
    const ratingBuckets = [
      { range: "9.0 - 10.0", count: 0 },
      { range: "8.5 - 8.9", count: 0 },
      { range: "8.0 - 8.4", count: 0 },
      { range: "7.5 - 7.9", count: 0 },
      { range: "0.0 - 7.4", count: 0 },
    ];

    movies.forEach((m) => {
      if (m.rating >= 9.0) ratingBuckets[0].count++;
      else if (m.rating >= 8.5) ratingBuckets[1].count++;
      else if (m.rating >= 8.0) ratingBuckets[2].count++;
      else if (m.rating >= 7.5) ratingBuckets[3].count++;
      else ratingBuckets[4].count++;
    });

    // 5. Top Rated list
    const topRated = [...movies]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 5);

    // Calculate Averages and Leaders
    const averageRating = movies.length > 0 ? parseFloat((ratingSum / movies.length).toFixed(2)) : 0;
    const averageRuntime = validRuntimeCount > 0 ? Math.round(runtimeSum / validRuntimeCount) : 0;

    let topDirectorName = "N/A";
    let topDirectorCount = 0;
    Object.entries(directorMap).forEach(([name, count]) => {
      if (count > topDirectorCount) {
        topDirectorCount = count;
        topDirectorName = name;
      }
    });

    const genreAverageRatings = Object.entries(genreRatingsMap).map(([genre, ratings]) => {
      const sum = ratings.reduce((acc, r) => acc + r, 0);
      const avg = ratings.length > 0 ? parseFloat((sum / ratings.length).toFixed(2)) : 0;
      return { genre, averageRating: avg };
    }).sort((a, b) => b.averageRating - a.averageRating).slice(0, 6);

    res.json({
      genreDistribution,
      ratingDistribution: ratingBuckets,
      moviesPerYear,
      languageDistribution,
      topRated,
      averageRating,
      averageRuntime,
      topDirector: { name: topDirectorName, count: topDirectorCount },
      moviesInRequestedEra: eraCount,
      genreAverageRatings,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Initialize dev or prod build middlewares
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Mount Vite's router middlewares
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IMDb Movie Recommendation Server successfully running on: http://localhost:${PORT}`);
  });
}

if (!process.env.NETLIFY) {
  startServer();
}

export default app;
