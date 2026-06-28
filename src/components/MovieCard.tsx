/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { MouseEvent } from "react";
import { Heart, Bookmark, Star, Play } from "lucide-react";
import { Movie } from "../types.ts";
import MoviePoster from "./MoviePoster.tsx";

interface MovieCardProps {
  key?: any;
  movie: Movie;
  onMovieClick: (m: Movie) => void;
  onFavoriteToggle: (m: Movie) => void | Promise<void>;
  onWatchlistToggle: (m: Movie) => void | Promise<void>;
  isFavorite: boolean;
  isInWatchlist: boolean;
}

export default function MovieCard({
  movie,
  onMovieClick,
  onFavoriteToggle,
  onWatchlistToggle,
  isFavorite,
  isInWatchlist
}: MovieCardProps) {

  const handleFav = (e: MouseEvent) => {
    e.stopPropagation();
    onFavoriteToggle(movie);
  };

  const handleWatchlist = (e: MouseEvent) => {
    e.stopPropagation();
    onWatchlistToggle(movie);
  };

  return (
    <div
      onClick={() => onMovieClick(movie)}
      id={`movie-card-${movie.movie_id}`}
      className="group relative flex flex-col bg-white border border-zinc-200 rounded-md overflow-hidden cursor-pointer shadow hover:shadow-lg transition-all duration-300 hover:scale-[1.03] select-none w-full"
    >
      {/* Poster Image Frame */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-100">
        <MoviePoster
          title={movie.title}
          year={movie.year}
          src={movie.poster_url}
          alt={movie.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500 bg-zinc-100"
          loading="lazy"
        />

        {/* Cinematic Backdrop Overlay on Hover */}
        <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-3 z-10">
          
          {/* Top Quick Actions */}
          <div className="flex items-center justify-between">
            <span className="bg-zinc-900/95 border border-white/10 text-stone-300 rounded px-1.5 py-0.5 text-[9px] font-bold">
              {movie.year}
            </span>
            <div className="flex items-center space-x-1.5">
              
              {/* Heart Favorite Trigger */}
              <button
                onClick={handleFav}
                className={`p-1.5 rounded-full backdrop-blur-md transition-all duration-200 hover:scale-110 cursor-pointer ${
                  isFavorite 
                    ? "bg-[#F5C518]/20 text-[#F5C518] border border-[#F5C518]/35"
                    : "bg-zinc-900/90 text-stone-300 border border-white/5 hover:text-[#F5C518] hover:bg-zinc-800"
                }`}
                title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-[#F5C518]" : ""}`} />
              </button>

              {/* Bookmark Watchlist Trigger */}
              <button
                onClick={handleWatchlist}
                className={`p-1.5 rounded-full backdrop-blur-md transition-all duration-200 hover:scale-110 cursor-pointer ${
                  isInWatchlist
                    ? "bg-[#F5C518]/20 text-[#F5C518] border border-[#F5C518]/35"
                    : "bg-zinc-900/90 text-stone-300 border border-white/5 hover:text-[#F5C518] hover:bg-zinc-800"
                }`}
                title={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isInWatchlist ? "fill-[#F5C518]" : ""}`} />
              </button>

            </div>
          </div>

          {/* Central Play Badge */}
          <div className="mx-auto flex items-center justify-center bg-[#F5C518] hover:bg-[#E2B30F] text-black rounded-full w-10 h-10 shadow-lg transform scale-50 group-hover:scale-100 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <Play className="w-4 h-4 fill-black text-black translate-x-0.5" />
          </div>

          {/* Bottom Overview Row */}
          <div className="text-left">
            <div className="flex items-center text-yellow-500 font-bold text-xs mb-1">
              <Star className="w-3.5 h-3.5 fill-yellow-500 mr-1" />
              <span>{movie.rating.toFixed(1)}</span>
              <span className="text-[9px] text-stone-500 font-normal ml-1">( {movie.votes >= 1000000 ? `${(movie.votes / 1000000).toFixed(1)}M` : `${(movie.votes / 1000).toFixed(0)}K`} )</span>
            </div>
            <p className="text-[10.5px] text-stone-300 line-clamp-2 leading-tight">
              {movie.description}
            </p>
          </div>

        </div>

        {/* Rating Corner badge in normal state */}
        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-md px-1.5 py-0.5 rounded text-[10px] text-yellow-600 flex items-center space-x-0.5 border border-zinc-200 font-bold group-hover:opacity-0 transition-opacity duration-200 shadow-sm">
          <Star className="w-2.5 h-2.5 fill-yellow-500 stroke-none" />
          <span>{movie.rating.toFixed(1)}</span>
        </div>
      </div>

      {/* Under-Poster Content Info panel */}
      <div className="p-3 text-left flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wide group-hover:text-red-650 transition-colors duration-200 truncate">
            {movie.title}
          </h3>
          <p className="text-[10px] text-red-650 font-bold truncate mt-0.5">
            {movie.genre}
          </p>
        </div>
        
        {/* Release tag metadata line */}
        <div className="flex items-center justify-between mt-2 border-t border-zinc-100 pt-2 text-[10px] text-zinc-500 font-semibold">
          <span>{movie.year}</span>
          <span>{movie.runtime} min</span>
        </div>
      </div>

    </div>
  );
}
