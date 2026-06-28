/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Movie } from "../src/types.js";

// Basic Tokenizer helper
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s,]/g, "") // remove punctuation except commas
    .replace(/,/g, " ")       // change commas to spaces
    .split(/\s+/)
    .filter((word) => word.length > 2); // filter out short stop words like "a", "an", "the", "to", etc.
}

// Compute Content-Based recommendations using TF-IDF and Cosine Similarity
export function getRecommendations(targetMovieId: string, allMovies: Movie[], limit: number = 6): Movie[] {
  const targetMovie = allMovies.find((m) => m.movie_id === targetMovieId);
  if (!targetMovie) return [];

  // 1. Build Document Soup for each movie
  const documents = allMovies.map((movie) => {
    // We boost Genre and Director weights by repeating them in our textual "feature soup"
    const genreBoost = (movie.genre + " ").repeat(4);
    const directorBoost = (movie.director + " ").repeat(3);
    const castBoost = movie.cast + " ";
    const description = movie.description;

    return {
      movie_id: movie.movie_id,
      text: `${movie.title} ${genreBoost} ${directorBoost} ${castBoost} ${description}`,
    };
  });

  // Tokenize documents
  const tokenizedDocs = documents.map((doc) => ({
    movie_id: doc.movie_id,
    tokens: tokenize(doc.text),
  }));

  // 2. Build Vocabulary and Document Frequencies (DF)
  const df: { [token: string]: number } = {};
  const vocabularySet = new Set<string>();

  tokenizedDocs.forEach((doc) => {
    const uniqueTokens = new Set(doc.tokens);
    uniqueTokens.forEach((token) => {
      vocabularySet.add(token);
      df[token] = (df[token] || 0) + 1;
    });
  });

  const vocabulary = Array.from(vocabularySet);
  const vocabularyIndexMap: { [token: string]: number } = {};
  vocabulary.forEach((token, index) => {
    vocabularyIndexMap[token] = index;
  });

  // Number of documents
  const N = allMovies.length;

  // Compute Inverse Document Frequencies (IDF)
  const idf: { [token: string]: number } = {};
  vocabulary.forEach((token) => {
    // Smooth IDF formula to prevent division by zero or negative IDFs
    idf[token] = Math.log((N + 1) / (df[token] + 1)) + 1;
  });

  // 3. Vectorize each document (TF-IDF sparse vector representations)
  // We'll compute sparse objects indexing word indices to save space/time
  const tfidfVectors = tokenizedDocs.map((doc) => {
    const tf: { [token: string]: number } = {};
    doc.tokens.forEach((token) => {
      tf[token] = (tf[token] || 0) + 1;
    });

    const vector: { [index: number]: number } = {};
    let magnitudeSq = 0;

    Object.keys(tf).forEach((token) => {
      const idx = vocabularyIndexMap[token];
      const termFreq = tf[token] / doc.tokens.length; // Normalized length TF
      const val = termFreq * (idf[token] || 1);
      vector[idx] = val;
      magnitudeSq += val * val;
    });

    return {
      movie_id: doc.movie_id,
      vector,
      magnitude: Math.sqrt(magnitudeSq),
    };
  });

  const targetVectorObj = tfidfVectors.find((v) => v.movie_id === targetMovieId);
  if (!targetVectorObj || targetVectorObj.magnitude === 0) return [];

  // 4. Calculate Cosine Similarity with other movies
  const recommendations = tfidfVectors
    .filter((v) => v.movie_id !== targetMovieId)
    .map((v) => {
      let dotProduct = 0;
      // Dot product calculation
      const keysA = Object.keys(targetVectorObj.vector).map(Number);
      keysA.forEach((idx) => {
        if (v.vector[idx]) {
          dotProduct += targetVectorObj.vector[idx] * v.vector[idx];
        }
      });

      let contentSimilarity = 0;
      if (v.magnitude > 0) {
        contentSimilarity = dotProduct / (targetVectorObj.magnitude * v.magnitude);
      }

      // Ratings Weight / Influence
      // The user wants genre similarity, movie description similarity, and ratings to factor in
      const currentMovieObj = allMovies.find((m) => m.movie_id === v.movie_id);
      const ratingFactor = currentMovieObj ? currentMovieObj.rating / 10.0 : 0.5;

      // 80% Content (genres, text, crew) and 20% movie rating rating factor
      const combinedScore = contentSimilarity * 0.8 + ratingFactor * 0.2;

      return {
        movie_id: v.movie_id,
        score: combinedScore,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  // Map back to corresponding Movie items
  return recommendations
    .map((rec) => allMovies.find((m) => m.movie_id === rec.movie_id))
    .filter((m): m is Movie => !!m);
}
