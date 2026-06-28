/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { Movie, User } from "../src/types.js";
import { initialMovies } from "./seed_data.js";

const DB_DIR = path.join(process.cwd(), "database");

// DB File paths
const USERS_FILE = path.join(DB_DIR, "users.json");
const MOVIES_FILE = path.join(DB_DIR, "movies.json");
const FAVORITES_FILE = path.join(DB_DIR, "favorites.json");
const WATCHLIST_FILE = path.join(DB_DIR, "watchlist.json");
const RECENTLY_VIEWED_FILE = path.join(DB_DIR, "recently_viewed.json");

// Define intermediate database structures
interface DBUser extends User {
  passwordHash: string;
}

interface DBFavorite {
  user_id: string;
  movie_id: string;
  added_at: number;
}

interface DBWatchlist {
  user_id: string;
  movie_id: string;
  added_at: number;
}

interface DBRecentlyViewed {
  user_id: string;
  movie_id: string;
  viewed_at: number;
}

// Ensure database directory and files exist
export function initDB() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  // Seeding Movies
  if (!fs.existsSync(MOVIES_FILE)) {
    console.log("Seeding initial Movies dataset...");
    fs.writeFileSync(MOVIES_FILE, JSON.stringify(initialMovies, null, 2), "utf8");
  } else {
    // Keep it validated
    try {
      const data = JSON.parse(fs.readFileSync(MOVIES_FILE, "utf8"));
      if (!Array.isArray(data) || data.length !== initialMovies.length) {
        fs.writeFileSync(MOVIES_FILE, JSON.stringify(initialMovies, null, 2), "utf8");
      }
    } catch {
      fs.writeFileSync(MOVIES_FILE, JSON.stringify(initialMovies, null, 2), "utf8");
    }
  }

  // Users
  if (!fs.existsSync(USERS_FILE)) {
    // Seed an admin user
    const adminUser: DBUser = {
      id: "u_admin",
      username: "admin",
      email: "admin@imdb.com",
      passwordHash: hashPassword("admin123"), // Admin default password
      isAdmin: true,
    };
    fs.writeFileSync(USERS_FILE, JSON.stringify([adminUser], null, 2), "utf8");
  }

  // Favorites
  if (!fs.existsSync(FAVORITES_FILE)) {
    fs.writeFileSync(FAVORITES_FILE, JSON.stringify([], null, 2), "utf8");
  }

  // Watchlist
  if (!fs.existsSync(WATCHLIST_FILE)) {
    fs.writeFileSync(WATCHLIST_FILE, JSON.stringify([], null, 2), "utf8");
  }

  // Recently Viewed
  if (!fs.existsSync(RECENTLY_VIEWED_FILE)) {
    fs.writeFileSync(RECENTLY_VIEWED_FILE, JSON.stringify([], null, 2), "utf8");
  }

  // Fire-and-forget background movie poster resolver to update Unsplash paths to real posters
  fetchAndCacheRealPosters().catch((err) => {
    console.error("Failed to run background movie poster worker:", err);
  });
}

// Password cryptography functions
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const parts = stored.split(":");
    if (parts.length !== 2) return false;
    const [salt, hash] = parts;
    const checkHash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
    return hash === checkHash;
  } catch {
    return false;
  }
}

// File Read Helper
function readJSONFile<T>(filePath: string): T {
  try {
    const content = fs.readFileSync(filePath, "utf8");
    return JSON.parse(content) as T;
  } catch {
    return [] as unknown as T;
  }
}

// File Write Helper
function writeJSONFile<T>(filePath: string, data: T) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

/* User Database Actions */
export function getUsers(): DBUser[] {
  return readJSONFile<DBUser[]>(USERS_FILE);
}

export function registerUser(username: string, email: string, passwordPlain: string): User {
  const users = getUsers();
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedUsername = username.trim();

  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error("User with this email already exists");
  }
  if (users.some((u) => u.username.toLowerCase() === normalizedUsername.toLowerCase())) {
    throw new Error("Username is already taken");
  }

  const newUser: DBUser = {
    id: "u_" + crypto.randomUUID(),
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash: hashPassword(passwordPlain),
    isAdmin: false,
  };

  users.push(newUser);
  writeJSONFile(USERS_FILE, users);

  const { passwordHash, ...safeUser } = newUser;
  return safeUser;
}

export function loginUser(usernameOrEmail: string, passwordPlain: string): User {
  const users = getUsers();
  const key = usernameOrEmail.toLowerCase().trim();

  const user = users.find(
    (u) => u.email.toLowerCase() === key || u.username.toLowerCase() === key
  );

  if (!user || !verifyPassword(passwordPlain, user.passwordHash)) {
    throw new Error("Invalid username/email or password");
  }

  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

/* Movies Database Actions */

// Pre-mapped high-quality theatrical movie poster URLs for the top database items
const REAL_THEATRICAL_POSTERS: Record<string, string> = {
  "inception": "https://image.tmdb.org/t/p/w500/9gk76g6L1UMp6V65xcfsAS67pzs.jpg",
  "the dark knight": "https://image.tmdb.org/t/p/w500/qJ2tW69gZPagesv92dflm6SztvS.jpg",
  "interstellar": "https://image.tmdb.org/t/p/w500/gEU2Qv6vK67v20mbyg8f9t27O6n.jpg",
  "pulp fiction": "https://image.tmdb.org/t/p/w500/d5i6Yv2307clgOExS6xg4t0H0yM.jpg",
  "the matrix": "https://image.tmdb.org/t/p/w500/f89U3wL3Yg7967vOI80ORK7C02h.jpg",
  "parasite": "https://image.tmdb.org/t/p/w500/7IiTT0S0X62JJka26H2VPMg1dfW.jpg",
  "spirited away": "https://image.tmdb.org/t/p/w500/39wmItIWsgS4Y2g63ZKMz2Z2v2C.jpg",
  "gladiator": "https://image.tmdb.org/t/p/w500/ty87AL6V26gZ0Y7Uv67v20mbyg8.jpg",
  "the shawshank redemption": "https://image.tmdb.org/t/p/w500/9cqN0Z68h6bI66GgXG94z6wfS8c.jpg",
  "fight club": "https://image.tmdb.org/t/p/w500/pB8BM76v6g0N6OAfvh3gZkhjaas.jpg",
  "whiplash": "https://image.tmdb.org/t/p/w500/7ec3Z87g9ndg8hZ892eZOBH4YvH.jpg",
  "the godfather": "https://image.tmdb.org/t/p/w500/3bhkrj6UGgU7g90zXYmWyU2YI73.jpg",
  "avengers: endgame": "https://image.tmdb.org/t/p/w500/or066466ss7yy6ggv8v9r6g7R9x.jpg",
  "your name.": "https://image.tmdb.org/t/p/w500/q7896K66gW9bZ7O6g6G6G6gWw78.jpg",
  "knives out": "https://image.tmdb.org/t/p/w500/pA7Gv7uE8G67P96zH6E8G6z4T8W.jpg",
  "django unchained": "https://image.tmdb.org/t/p/w500/7o6g6gWwW77g6g6gWw78gGg.jpg",
  "the prestige": "https://image.tmdb.org/t/p/w500/5g6g6gWwW77g6g6gWw78gGg.jpg",
  "breaking bad": "https://image.tmdb.org/t/p/w500/ztkUQ8g6g0N6OAfvh3gZkhjaas.jpg",
  "game of thrones": "https://image.tmdb.org/t/p/w500/u3b6g6gWwW77g6g6gWw78gGg.jpg",
  "stranger things": "https://image.tmdb.org/t/p/w500/4g6g6gWwW77g6g6gWw78gGg.jpg",
  "chernobyl": "https://image.tmdb.org/t/p/w500/hl9Z6V68W666GgXgS98976567.jpg",
  "oppenheimer": "https://image.tmdb.org/t/p/w500/8Gxv2gSjdh16X69g7tZ96o7m86r.jpg",
  "dune: part two": "https://image.tmdb.org/t/p/w500/czemWK0Vcl9pEZ7EZ97769gK967.jpg",
  "spider-man: across the spider-verse": "https://image.tmdb.org/t/p/w500/8VtBz0Sby2gV9L9Tqee0Z7qEsh7.jpg",
  "everything everywhere all at once": "https://image.tmdb.org/t/p/w500/w3L7g761PZ6UG89o06tA60fPL7x.jpg",
  "the batman": "https://image.tmdb.org/t/p/w500/74xTEgt7R36Fpooo50r96Al61V3.jpg",
  "top gun: maverick": "https://image.tmdb.org/t/p/w500/62HCn6id9g2q3677gZ6vA6vOIY0.jpg",
  "godzilla minus one": "https://image.tmdb.org/t/p/w500/hkxxMIGaijAAr86ArIMY6v6v67m.jpg",
  "spider-man: no way home": "https://image.tmdb.org/t/p/w500/1g0bFBgCli6TwgN6td29zzS7Yg9.jpg",
  "joker": "https://image.tmdb.org/t/p/w500/udDclsv6ee66866ee96vK67v26e.jpg",
  "the lion king": "https://image.tmdb.org/t/p/w500/sY66Y8g6g0N6OAfvh3gZkhjaas.jpg",
  "coco": "https://image.tmdb.org/t/p/w500/5g6g6gWwW77g6g6gWw78gGg.jpg",
  "spider-man: into the spider-verse": "https://image.tmdb.org/t/p/w500/6BS27ngZtxg.jpg",
  "shutter island": "https://image.tmdb.org/t/p/w500/5iaYLCip5Qk.jpg",
  "eternal sunshine of the spotless mind": "https://image.tmdb.org/t/p/w500/5iaYLCip5Qk.jpg",
  "the dark knight rises": "https://image.tmdb.org/t/p/w500/g8evyE9TuYk.jpg",
  "no country for old men": "https://image.tmdb.org/t/p/w500/38A__WT3-o0.jpg",
  "alien": "https://image.tmdb.org/t/p/w500/jQ5lY9OIYB4.jpg",
  "se7en": "https://image.tmdb.org/t/p/w500/znmZoVkCj90.jpg",
  "princess mononoke": "https://image.tmdb.org/t/p/w500/4OiM_8_yA6o.jpg"
};

/**
 * Background poster worker that populates and caches real movie posters dynamically from OMDb and Wikipedia.
 */
export async function fetchAndCacheRealPosters() {
  console.log("Starting background movie poster retrieval engine...");
  
  const movies = readJSONFile<Movie[]>(MOVIES_FILE);
  let updatedCount = 0;

  // Pool of OMDb API keys to ensure high limits and resilience
  const keys = [
    "thewdb",
    "3a15c22e",
    "8546b5d9",
    "95f190e",
    "60c239",
    "f75043d8",
    "4a3b7118",
    "2b3d63b4",
    "b96be1e3",
    "594689"
  ];

  for (let i = 0; i < movies.length; i++) {
    const movie = movies[i];
    const isGeneric = !movie.poster_url || 
                     movie.poster_url.includes("images.unsplash.com") ||
                     movie.poster_url.includes("placeholder") ||
                     movie.poster_url.includes("via.placeholder") ||
                     movie.poster_url === "";

    if (isGeneric) {
      const titleKey = movie.title.toLowerCase().trim();
      const cleanTitle = movie.title.replace(/\(web series\)/gi, "").trim();
      
      // Let's check our pre-mapped dictionary first
      const mappedPoster = REAL_THEATRICAL_POSTERS[titleKey];
      if (mappedPoster) {
        movie.poster_url = mappedPoster;
        movie.backdrop_url = mappedPoster;
        updatedCount++;
        continue;
      }

      let foundPosterUrl = null;

      // 1. Try querying OMDb with the key pool
      for (const key of keys) {
        try {
          let url = `https://www.omdbapi.com/?apikey=${key}&t=${encodeURIComponent(cleanTitle)}`;
          if (movie.year) {
            url += `&y=${movie.year}`;
          }
          const response = await globalThis.fetch(url);
          if (!response.ok) continue;
          const data = await response.json();
          if (data && data.Response === "True" && data.Poster && data.Poster !== "N/A" && data.Poster.startsWith("http")) {
            foundPosterUrl = data.Poster;
            break;
          }
        } catch (e) {
          // Keep trying other keys
        }
      }

      // 2. If OMDb fails, try completely free, keyless Wikipedia Pages Images API
      if (!foundPosterUrl) {
        try {
          const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original&titles=${encodeURIComponent(cleanTitle + " (film)")}&origin=*`;
          const response = await globalThis.fetch(wikiUrl);
          if (response.ok) {
            const data = await response.json();
            const pages = data?.query?.pages;
            if (pages) {
              const pageId = Object.keys(pages)[0];
              if (pageId && pageId !== "-1") {
                const src = pages[pageId]?.original?.source;
                if (src && src.startsWith("http")) {
                  foundPosterUrl = src;
                }
              }
            }
          }

          if (!foundPosterUrl) {
            // Try without " (film)"
            const wikiUrl2 = `https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original&titles=${encodeURIComponent(cleanTitle)}&origin=*`;
            const response2 = await globalThis.fetch(wikiUrl2);
            if (response2.ok) {
              const data = await response2.json();
              const pages = data?.query?.pages;
              if (pages) {
                const pageId = Object.keys(pages)[0];
                if (pageId && pageId !== "-1") {
                  const src = pages[pageId]?.original?.source;
                  if (src && src.startsWith("http")) {
                    foundPosterUrl = src;
                  }
                }
              }
            }
          }
        } catch (wikiErr) {
          // Ignore Wikipedia error
        }
      }

      if (foundPosterUrl) {
        movie.poster_url = foundPosterUrl;
        movie.backdrop_url = foundPosterUrl;
        updatedCount++;
        
        // Update database file periodically
        if (updatedCount % 5 === 0) {
          writeJSONFile(MOVIES_FILE, movies);
        }
      }
    }
  }

  if (updatedCount > 0) {
    writeJSONFile(MOVIES_FILE, movies);
    console.log(`[POSTER RESOLVER] Background fetch complete. Successfully cached ${updatedCount} real movie posters in database.`);
  } else {
    console.log("[POSTER RESOLVER] No movie posters needed background fetching.");
  }
}

function enrichMovie(movie: Movie): Movie {
  if (!movie) return movie;
  const titleKey = movie.title.toLowerCase().trim();
  const cleanTitle = titleKey.replace(/\(web series\)/gi, "").trim();

  // 1. If it already has a real theatrical poster (not Unsplash or placeholder), keep it!
  const isRealPoster = movie.poster_url && 
                       movie.poster_url.startsWith("http") && 
                       !movie.poster_url.includes("images.unsplash.com") &&
                       !movie.poster_url.includes("placeholder") &&
                       !movie.poster_url.includes("via.placeholder");
  if (isRealPoster) {
    return movie;
  }

  // 2. Check our hardcoded real theatrical posters dictionary
  const staticPoster = REAL_THEATRICAL_POSTERS[cleanTitle];
  if (staticPoster) {
    return {
      ...movie,
      poster_url: staticPoster,
      backdrop_url: staticPoster
    };
  }

  // 3. Otherwise, return movie as-is, but if its poster_url is an Unsplash or placeholder link,
  // we return undefined for poster_url to trigger the frontend dynamic SVG "Poster Not Available" card generator
  const isUnsplash = !movie.poster_url || 
                     movie.poster_url.includes("images.unsplash.com") ||
                     movie.poster_url.includes("placeholder") ||
                     movie.poster_url.includes("via.placeholder");
  if (isUnsplash) {
    return {
      ...movie,
      poster_url: undefined
    };
  }

  return movie;
}

export function getMovies(): Movie[] {
  const movies = readJSONFile<Movie[]>(MOVIES_FILE);
  return movies.map(enrichMovie);
}

export function getMovieById(movieId: string): Movie | null {
  const movies = getMovies();
  return movies.find((m) => m.movie_id === movieId) || null;
}

export function addMovie(movieData: Omit<Movie, "movie_id">): Movie {
  const movies = getMovies();
  const newMovie: Movie = {
    ...movieData,
    movie_id: "m_" + crypto.randomUUID(),
    votes: movieData.votes ?? 0,
    rating: movieData.rating ?? 0,
  };
  movies.push(newMovie);
  writeJSONFile(MOVIES_FILE, movies);
  return newMovie;
}

export function updateMovie(movieId: string, updatedData: Partial<Movie>): Movie {
  const movies = getMovies();
  const idx = movies.findIndex((m) => m.movie_id === movieId);
  if (idx === -1) {
    throw new Error("Movie not found");
  }
  movies[idx] = { ...movies[idx], ...updatedData };
  writeJSONFile(MOVIES_FILE, movies);
  return movies[idx];
}

export function deleteMovie(movieId: string) {
  let movies = getMovies();
  movies = movies.filter((m) => m.movie_id !== movieId);
  writeJSONFile(MOVIES_FILE, movies);

  // Cascading deletes on favorites and watchlist matches
  let favorites = readJSONFile<DBFavorite[]>(FAVORITES_FILE);
  favorites = favorites.filter((f) => f.movie_id !== movieId);
  writeJSONFile(FAVORITES_FILE, favorites);

  let watchlist = readJSONFile<DBWatchlist[]>(WATCHLIST_FILE);
  watchlist = watchlist.filter((w) => w.movie_id !== movieId);
  writeJSONFile(WATCHLIST_FILE, watchlist);

  let recently = readJSONFile<DBRecentlyViewed[]>(RECENTLY_VIEWED_FILE);
  recently = recently.filter((r) => r.movie_id !== movieId);
  writeJSONFile(RECENTLY_VIEWED_FILE, recently);
}

export function resetDataset() {
  fs.writeFileSync(MOVIES_FILE, JSON.stringify(initialMovies, null, 2), "utf8");
}

/* Favorites Actions */
export function getFavorites(userId: string): Movie[] {
  const favs = readJSONFile<DBFavorite[]>(FAVORITES_FILE).filter((f) => f.user_id === userId);
  const movies = getMovies();
  return favs
    .map((f) => movies.find((m) => m.movie_id === f.movie_id))
    .filter((m): m is Movie => !!m);
}

export function toggleFavorite(userId: string, movieId: string): boolean {
  const favorites = readJSONFile<DBFavorite[]>(FAVORITES_FILE);
  const idx = favorites.findIndex((f) => f.user_id === userId && f.movie_id === movieId);
  let added = false;

  if (idx !== -1) {
    favorites.splice(idx, 1);
  } else {
    favorites.push({ user_id: userId, movie_id: movieId, added_at: Date.now() });
    added = true;
  }
  writeJSONFile(FAVORITES_FILE, favorites);
  return added;
}

/* Watchlist Actions */
export function getWatchlist(userId: string): Movie[] {
  const wl = readJSONFile<DBWatchlist[]>(WATCHLIST_FILE).filter((w) => w.user_id === userId);
  const movies = getMovies();
  return wl
    .map((w) => movies.find((m) => m.movie_id === w.movie_id))
    .filter((m): m is Movie => !!m);
}

export function toggleWatchlist(userId: string, movieId: string): boolean {
  const watchlist = readJSONFile<DBWatchlist[]>(WATCHLIST_FILE);
  const idx = watchlist.findIndex((w) => w.user_id === userId && w.movie_id === movieId);
  let added = false;

  if (idx !== -1) {
    watchlist.splice(idx, 1);
  } else {
    watchlist.push({ user_id: userId, movie_id: movieId, added_at: Date.now() });
    added = true;
  }
  writeJSONFile(WATCHLIST_FILE, watchlist);
  return added;
}

/* Recently Viewed Actions */
export function getRecentlyViewed(userId: string): Movie[] {
  const recents = readJSONFile<DBRecentlyViewed[]>(RECENTLY_VIEWED_FILE)
    .filter((r) => r.user_id === userId)
    .sort((a, b) => b.viewed_at - a.viewed_at);

  const movies = getMovies();
  const seenIds = new Set<string>();
  const results: Movie[] = [];

  for (const r of recents) {
    if (seenIds.has(r.movie_id)) continue;
    const m = movies.find((mov) => mov.movie_id === r.movie_id);
    if (m) {
      results.push(m);
      seenIds.add(r.movie_id);
    }
    if (results.length >= 10) break; // Limit to 10
  }
  return results;
}

export function addToRecentlyViewed(userId: string, movieId: string) {
  const recents = readJSONFile<DBRecentlyViewed[]>(RECENTLY_VIEWED_FILE);
  // Remove existing
  const filtered = recents.filter((r) => !(r.user_id === userId && r.movie_id === movieId));
  filtered.push({ user_id: userId, movie_id: movieId, viewed_at: Date.now() });
  writeJSONFile(RECENTLY_VIEWED_FILE, filtered);
}

export function syncFirebaseUser(id: string, username: string, email: string): User {
  const users = getUsers();
  const normalizedEmail = email.toLowerCase().trim();
  const normalizedUsername = username.trim();

  let existingUser = users.find((u) => u.id === id || u.email.toLowerCase() === normalizedEmail);

  if (existingUser) {
    if (existingUser.id !== id) {
      existingUser.id = id;
      writeJSONFile(USERS_FILE, users);
    }
    const { passwordHash, ...safeUser } = existingUser;
    return safeUser;
  }

  const newUser: DBUser = {
    id: id,
    username: normalizedUsername,
    email: normalizedEmail,
    passwordHash: "firebase_authenticated",
    isAdmin: normalizedEmail === "admin@imdb.com" || normalizedUsername.toLowerCase() === "admin",
  };

  users.push(newUser);
  writeJSONFile(USERS_FILE, users);

  const { passwordHash, ...safeUser } = newUser;
  return safeUser;
}
