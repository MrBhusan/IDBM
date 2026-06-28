/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Movie {
  movie_id: string;
  title: string;
  genre: string; // Comma separated: "Action, Sci-Fi, Thriller"
  rating: number; // 0.0 to 10.0
  year: number;
  runtime: number; // in minutes
  language: string;
  country: string;
  director: string;
  writer: string;
  cast: string; // Comma separated cast members
  votes: number;
  description: string;
  poster_url?: string;
  backdrop_url?: string;
  trailer_url?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  isAdmin?: boolean;
}

export interface SearchFilters {
  genre?: string;
  ratingMin?: number;
  yearMin?: number;
  yearMax?: number;
  language?: string;
  country?: string;
  query?: string;
  sortBy?: 'rating' | 'year' | 'votes' | 'title';
  sortOrder?: 'asc' | 'desc';
}

export interface RecentlyViewed {
  user_id: string;
  movie_id: string;
  viewed_at: number;
}

export interface WatchlistItem {
  user_id: string;
  movie_id: string;
  added_at: number;
}

export interface FavoriteItem {
  user_id: string;
  movie_id: string;
  added_at: number;
}

export interface DashboardStats {
  genreDistribution: { [genre: string]: number };
  ratingDistribution: { range: string; count: number }[];
  moviesPerYear: { year: number; count: number }[];
  languageDistribution: { [lang: string]: number };
  topRated: Movie[];
  averageRating?: number;
  averageRuntime?: number;
  topDirector?: { name: string; count: number };
  moviesInRequestedEra?: number;
  genreAverageRatings?: { genre: string; averageRating: number }[];
}
