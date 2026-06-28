/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { SearchFilters } from "../src/types.js";

let aiInstance: GoogleGenAI | null = null;

// Initialize Gemini safely to avoid crash if API key is not set
function getAIClient(): GoogleGenAI | null {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY || "";
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not configured. Falling back to regex parser.");
      return null;
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Full intelligence fallback parser for local sandbox context
function fallbackParseQuery(query: string): SearchFilters {
  const normalized = query.toLowerCase();
  const filters: SearchFilters = { query };

  // 1. Detect common genres
  const genres = ["action", "comedy", "drama", "sci-fi", "scifi", "thriller", "romance", "adventure", "animation", "horror", "crime", "mystery", "biography"];
  for (const g of genres) {
    if (normalized.includes(g)) {
      filters.genre = g === "scifi" ? "Sci-Fi" : g.charAt(0).toUpperCase() + g.slice(1);
      break;
    }
  }

  // 2. Rating numbers check (e.g. "above 8", "rating 8.5", "best thriller above 8")
  const ratingMatch = normalized.match(/(?:above|greater than|rating|min|>)\s*([0-9](?:\.[0-9])?)/) || normalized.match(/([0-9](?:\.[0-9])?)\s*\+/);
  if (ratingMatch && ratingMatch[1]) {
    filters.ratingMin = parseFloat(ratingMatch[1]);
  }

  // 3. Year check (e.g. "from 2020", "after 2010", "release year 2014")
  const yearMatch = normalized.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch && yearMatch[1]) {
    const year = parseInt(yearMatch[1], 10);
    if (normalized.includes("after") || normalized.includes("since") || normalized.includes("above")) {
      filters.yearMin = year;
    } else if (normalized.includes("before") || normalized.includes("older than")) {
      filters.yearMax = year;
    } else {
      // equal or around that year
      filters.yearMin = year - 1;
      filters.yearMax = year + 1;
    }
  }

  // 4. English / foreign languages
  if (normalized.includes("english")) {
    filters.language = "English";
  } else if (normalized.includes("japanese") || normalized.includes("anime")) {
    filters.language = "Japanese";
  } else if (normalized.includes("korean")) {
    filters.language = "Korean";
  } else if (normalized.includes("french")) {
    filters.language = "French";
  } else if (normalized.includes("spanish")) {
    filters.language = "Spanish";
  }

  // 5. Sorting
  if (normalized.includes("best") || normalized.includes("top rated") || normalized.includes("popular")) {
    filters.sortBy = "rating";
  } else if (normalized.includes("recent") || normalized.includes("latest") || normalized.includes("new")) {
    filters.sortBy = "year";
  }

  return filters;
}

// Parse natural language queries with Gemini 3.5 Flash
export async function parseQueryWithAI(userQuery: string): Promise<SearchFilters> {
  const client = getAIClient();
  if (!client) {
    return fallbackParseQuery(userQuery);
  }

  const prompt = `Convert the following natural language movie recommendation query into structured filter parameters.
Query: "${userQuery}"

Strictly match genres, ratings, and language keywords.
If no explicit sorting is specified but terms like 'best', 'highest rated', 'popular' are used, apply sortBy 'rating' or 'votes'.
Ensure output conforms strictly to the provided JSON schema.`;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `You are an intelligence engine that converts a user's film query into search filters.
Supported Genres: Action, Sci-Fi, Adventure, Crime, Drama, Thriller, Comedy, Animation, Fantasy, Romance, Horror, Mystery, Biography, Western.
Supported Languages: English, Korean, Japanese, French, Spanish, Portuguese.
Supported Sorting Fields (sortBy): rating, year, votes.
Ensure numbers are correctly parsed into floats or integers. Return empty/null keys if they are not requested.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            genre: { type: Type.STRING, description: "Exactly matches one of the Supported Genres, or null" },
            ratingMin: { type: Type.NUMBER, description: "Numeric float representing minimum rating or null" },
            yearMin: { type: Type.INTEGER, description: "4-digit release year minimum or null" },
            yearMax: { type: Type.INTEGER, description: "4-digit release year maximum or null" },
            language: { type: Type.STRING, description: "Capitalized language filter string or null" },
            country: { type: Type.STRING, description: "Country filter or null" },
            query: { type: Type.STRING, description: "Keyword string to search inside title, description, cast or crew, or null" },
            sortBy: { type: Type.STRING, description: "One of: rating, year, votes or null" },
          },
        },
      },
    });

    const parsedJson = JSON.parse(response.text.trim()) as SearchFilters;
    // Basic cleanup
    const cleanFilters: SearchFilters = {};
    if (parsedJson.genre) cleanFilters.genre = parsedJson.genre;
    if (parsedJson.ratingMin) cleanFilters.ratingMin = Number(parsedJson.ratingMin);
    if (parsedJson.yearMin) cleanFilters.yearMin = Number(parsedJson.yearMin);
    if (parsedJson.yearMax) cleanFilters.yearMax = Number(parsedJson.yearMax);
    if (parsedJson.language) cleanFilters.language = parsedJson.language;
    if (parsedJson.country) cleanFilters.country = parsedJson.country;
    if (parsedJson.query) cleanFilters.query = parsedJson.query;
    if (parsedJson.sortBy) cleanFilters.sortBy = parsedJson.sortBy;

    return cleanFilters;
  } catch (error) {
    console.error("Failed parsing search query with Gemini, using fallback.", error);
    return fallbackParseQuery(userQuery);
  }
}
