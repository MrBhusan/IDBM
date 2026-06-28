/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Movie } from "../src/types.js";
import { updateMovie } from "./db.js";

// Keywords to ignore to filter out non-official / fan-made videos
const IGNORE_KEYWORDS = [
  "fanmade",
  "fan-made",
  "reaction",
  "review",
  "gameplay",
  "concept trailer",
  "concept teaser",
  "concept",
  "parody",
  "tribute",
  "spoiler",
  "breakdown",
  "ending explained",
  "clip compilation",
  "compilation",
  "walkthrough",
  "let's play",
  "lets play"
];

// Official studio channel names or identifiers to prioritize
const OFFICIAL_CHANNELS = [
  "warner bros",
  "universal pictures",
  "sony pictures",
  "marvel entertainment",
  "paramount pictures",
  "netflix",
  "hbo",
  "walt disney studios",
  "disney",
  "a24",
  "mgm",
  "lionsgate",
  "apple tv",
  "amazon prime video",
  "prime video",
  "hulu",
  "fx networks",
  "bbc",
  "amc",
  "star wars",
  "pixar",
  "searchlight pictures",
  "focus features"
];

// Pre-mapped video IDs for the most popular movies in our database to ensure instant 100% reliable trailers
const POPULAR_TRAILERS: Record<string, string> = {
  "m1": "YoHD9XEInc0", // Inception
  "m2": "EXeTwQWrcwY", // The Dark Knight
  "m3": "zSWdZVtXT7E", // Interstellar
  "m4": "s7EdQ4FqbhY", // Pulp Fiction
  "m5": "vKQi3bBA1y8", // The Matrix
  "m6": "5xH0HfJHsaY", // Parasite
  "m7": "ByXuk9QqQkk", // Spirited Away
  "m8": "P5ieIbInFpg", // Gladiator
  "m9": "NmzuHjWmXOc", // The Shawshank Redemption
  "m10": "qtRKdVHc-cE", // Fight Club
  "m11": "7d_jQPypb0o", // Whiplash
  "m12": "UaVTIH8ZyA8", // The Godfather
  "m13": "TcMBFSGVi1c", // Avengers: Endgame
  "m14": "hRfHcp2t69c", // Your Name.
  "m15": "qGqiHJTsRkQ", // Knives Out
  "m16": "0fUCuvNlOCg", // Django Unchained
  "m17": "o4gHCmTQDWI", // The Prestige
  "m18": "8-_tQGNmSGo", // WALL-E
  "m19": "1Fg5iWmQjwk", // The Grand Budapest Hotel
  "m20": "ioppb0-SZBY", // The Departed
  "m21": "9CtIXPhPo0g", // Arrietty
  "m22": "0pdqf4P9MB8", // La La Land
  "m23": "4eaZ_adeFYI", // Superbad
  "m24": "yNncHPl1UXg", // Zodiac
  "m25": "HUECQuI61_Q", // Amélie
  "m26": "6BS27ngZtxg", // Roma
  "m27": "wJ1TOratYC8", // Seven Samurai
  "m28": "34WIbmXkewU", // The Intouchables
  "m29": "dcUOO4Itgmw", // City of God
  "m30": "xlnPHQvBvRo", // Coco
  "m31": "lFzVJEksoDY", // The Lion King
  "m32": "g4Hn_mX2484", // Spider-Man: Into the Spider-Verse
  "m33": "dlnmQbPGuls", // The Truman Show
  "m34": "5iaYLCip5Qk", // Shutter Island
  "m35": "07-QBnEkgXU", // Eternal Sunshine of the Spotless Mind
  "m36": "g8evyE9TuYk", // The Dark Knight Rises
  "m37": "38A__WT3-o0", // No Country for Old Men
  "m38": "jQ5lY9OIYB4", // Alien
  "m39": "znmZoVkCj90", // Se7en
  "m40": "4OiM_8_yA6o"  // Princess Mononoke
};

/**
 * Searches DuckDuckGo HTML search for YouTube links to bypass CAPTCHA constraints.
 * Extremely lightweight and reliable fallback.
 */
async function searchYoutubeViaDuckDuckGo(title: string, year: number): Promise<string | null> {
  try {
    const query = `site:youtube.com ${title} ${year} official trailer`;
    console.log(`[DDG Fallback] Performing DuckDuckGo search for: "${query}"`);
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;

    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      }
    });

    if (!response.ok) {
      console.warn(`[DDG Fallback] DuckDuckGo search returned status ${response.status}`);
      return null;
    }

    const html = await response.text();

    const watchRegexes = [
      /watch%3Fv%3D([A-Za-z0-9_-]{11})/gi,
      /watch\?v=([A-Za-z0-9_-]{11})/gi,
      /youtu\.be\/([A-Za-z0-9_-]{11})/gi,
      /youtu\.be%2F([A-Za-z0-9_-]{11})/gi,
      /embed\/([A-Za-z0-9_-]{11})/gi
    ];

    for (const regex of watchRegexes) {
      const matches = [...html.matchAll(regex)];
      if (matches && matches.length > 0) {
        // Filter out any known invalid IDs or duplicates
        const uniqueIds = Array.from(new Set(matches.map(m => m[1])));
        if (uniqueIds.length > 0) {
          const trailerUrl = `https://www.youtube.com/embed/${uniqueIds[0]}`;
          console.log(`[DDG Fallback] Successfully found trailer via DuckDuckGo for "${title}": ${trailerUrl}`);
          return trailerUrl;
        }
      }
    }
  } catch (err) {
    console.error("[DDG Fallback] DuckDuckGo search exception:", err);
  }
  return null;
}

/**
 * Fallback scraping-based search for YouTube videos when no API Key is available
 * or when the API key quota has been exhausted.
 */
async function searchYoutubeScrapeless(title: string, year: number): Promise<string | null> {
  // Try Youtube Results page first
  try {
    const query = `${title} ${year} official trailer`;
    console.log(`[Youtube Fallback] Performing scrapeless YouTube search for: "${query}"`);
    const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

    const response = await fetch(searchUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
      }
    });

    if (response.ok) {
      const html = await response.text();

      // Match '"videoId":"XXXXXXXXXXX"' which is part of ytInitialData JSON inside YouTube search results
      const videoIdMatches = [...html.matchAll(/"videoId"\s*:\s*"([A-Za-z0-9_-]{11})"/g)];
      if (videoIdMatches && videoIdMatches.length > 0) {
        const uniqueIds = Array.from(new Set(videoIdMatches.map(m => m[1])));
        if (uniqueIds.length > 0) {
          const trailerUrl = `https://www.youtube.com/embed/${uniqueIds[0]}`;
          console.log(`[Youtube Fallback] Found video ID via scraping for "${title}": ${trailerUrl}`);
          return trailerUrl;
        }
      }

      // Match raw "/watch?v=XXXXXXXXXXX"
      const watchMatches = [...html.matchAll(/\/watch\?v=([A-Za-z0-9_-]{11})/g)];
      if (watchMatches && watchMatches.length > 0) {
        const uniqueIds = Array.from(new Set(watchMatches.map(m => m[1])));
        if (uniqueIds.length > 0) {
          const trailerUrl = `https://www.youtube.com/embed/${uniqueIds[0]}`;
          console.log(`[Youtube Fallback] Found video ID via watch links for "${title}": ${trailerUrl}`);
          return trailerUrl;
        }
      }
    } else {
      console.warn(`[Youtube Fallback] YouTube results page returned status ${response.status}`);
    }
  } catch (err) {
    console.error("[Youtube Fallback] Error running YouTube page search:", err);
  }

  // Fallback to DuckDuckGo search if direct YouTube results scrapeless search fails
  console.log(`[Youtube Fallback] YouTube scraping returned no matches or is blocked. Attempting DDG site search...`);
  return await searchYoutubeViaDuckDuckGo(title, year);
}

/**
 * Searches for a movie or TV show trailer on YouTube using the YouTube Data API v3.
 * Implements fallback search strategies, scoring, and robust error handling.
 */
export async function getOrFetchMovieTrailer(movie: Movie): Promise<string | null> {
  // 1. If trailer_url already exists, return it directly
  if (movie.poster_url && movie.poster_url.includes("youtube.com/embed/")) {
    return movie.poster_url;
  }
  
  const existingUrl = (movie as any).trailer_url;
  if (existingUrl) {
    return existingUrl;
  }

  // Check popular hardcoded map first for instant zero-latency loading
  if (POPULAR_TRAILERS[movie.movie_id]) {
    const trailerUrl = `https://www.youtube.com/embed/${POPULAR_TRAILERS[movie.movie_id]}`;
    console.log(`[Youtube Cache] Instant match for popular movie "${movie.title}": ${trailerUrl}`);
    try {
      updateMovie(movie.movie_id, { trailer_url: trailerUrl } as any);
    } catch (e) {}
    return trailerUrl;
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    console.warn("YOUTUBE_API_KEY is not defined. Initiating scrapeless dynamic search.");
    const fallbackUrl = await searchYoutubeScrapeless(movie.title, movie.year);
    if (fallbackUrl) {
      try {
        updateMovie(movie.movie_id, { trailer_url: fallbackUrl } as any);
      } catch (dbErr) {
        console.error("Failed to cache trailer_url in database:", dbErr);
      }
    }
    return fallbackUrl;
  }

  // 2. Fallback search queries list
  const queries: string[] = [
    `${movie.title} ${movie.year} official trailer`,
    `${movie.title} official trailer`,
    `${movie.title} trailer`,
    `${movie.title} season trailer`,
    `${movie.title} teaser trailer`
  ];

  for (const query of queries) {
    try {
      console.log(`Searching YouTube API for query: "${query}"`);
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q=${encodeURIComponent(query)}&maxResults=5&key=${apiKey}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error(`YouTube API returned status ${response.status}:`, errorData);
        // If quota exceeded or invalid API key, fall back to scrapeless search
        if (response.status === 403 || response.status === 400) {
          console.log(`[YouTube API] API key issue detected (${response.status}). Falling back to scrapeless search...`);
          const fallbackUrl = await searchYoutubeScrapeless(movie.title, movie.year);
          if (fallbackUrl) {
            try {
              updateMovie(movie.movie_id, { trailer_url: fallbackUrl } as any);
            } catch (dbErr) {
              console.error("Failed to cache trailer_url in database:", dbErr);
            }
          }
          return fallbackUrl;
        }
        continue;
      }

      const data = await response.json();
      if (!data.items || data.items.length === 0) {
        continue;
      }

      // Score and select the best video match
      let bestVideoId: string | null = null;
      let highestScore = -999;

      for (const item of data.items) {
        const videoId = item.id?.videoId;
        if (!videoId) continue;

        const title = (item.snippet?.title || "").toLowerCase();
        const channelTitle = (item.snippet?.channelTitle || "").toLowerCase();
        const description = (item.snippet?.description || "").toLowerCase();

        // Check ignore list
        let shouldIgnore = false;
        for (const keyword of IGNORE_KEYWORDS) {
          if (title.includes(keyword) || description.includes(keyword)) {
            shouldIgnore = true;
            break;
          }
        }

        if (shouldIgnore) {
          continue;
        }

        // Calculate matchmaking score
        let score = 0;

        // Is it an official studio/network channel?
        const isOfficialChannel = OFFICIAL_CHANNELS.some(ch => channelTitle.includes(ch));
        if (isOfficialChannel) {
          score += 50;
        }

        // Title matches "official trailer" or "teaser"
        if (title.includes("official trailer")) {
          score += 30;
        } else if (title.includes("teaser trailer") || title.includes("official teaser")) {
          score += 20;
        } else if (title.includes("trailer")) {
          score += 10;
        }

        // Match movie title in video title
        if (title.includes(movie.title.toLowerCase())) {
          score += 15;
        }

        // Match release year in video title
        if (title.includes(String(movie.year))) {
          score += 10;
        }

        // Select the one with the highest quality match score
        if (score > highestScore) {
          highestScore = score;
          bestVideoId = videoId;
        }
      }

      if (bestVideoId) {
        const trailerUrl = `https://www.youtube.com/embed/${bestVideoId}`;
        console.log(`Found high match trailer for "${movie.title}": ${trailerUrl} (Score: ${highestScore})`);
        
        // Cache the result in the database
        try {
          updateMovie(movie.movie_id, { trailer_url: trailerUrl } as any);
        } catch (dbErr) {
          console.error("Failed to cache trailer_url in database:", dbErr);
        }
        
        return trailerUrl;
      }
    } catch (err) {
      console.error(`Error searching YouTube for query "${query}":`, err);
    }
  }

  return null;
}
