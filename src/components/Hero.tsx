/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Info, Play, Plus, Check } from "lucide-react";
import { Movie } from "../types.ts";

interface HeroProps {
  movie: Movie | null;
  onMovieClick: (m: Movie) => void;
  onWatchlistToggle: (m: Movie) => void;
  isInWatchlist: boolean;
}

export default function Hero({ movie, onMovieClick, onWatchlistToggle, isInWatchlist }: HeroProps) {
  // Set up state for image error handling or use a solid fallback based on genres
  const getDynamicFallbackBackdrop = (genres: string = "") => {
    const lower = genres.toLowerCase();
    if (lower.includes("sci-fi") || lower.includes("science fiction")) {
      return "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1600&auto=format&fit=crop";
    }
    if (lower.includes("action") || lower.includes("adventure")) {
      return "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1600&auto=format&fit=crop";
    }
    if (lower.includes("crime") || lower.includes("thriller")) {
      return "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=1600&auto=format&fit=crop";
    }
    if (lower.includes("animation") || lower.includes("family")) {
      return "https://images.unsplash.com/photo-1500964757637-c85e8a162699?q=80&w=1600&auto=format&fit=crop";
    }
    return "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1600&auto=format&fit=crop";
  };

  const initialSrc = movie ? (movie.backdrop_url || movie.poster_url || getDynamicFallbackBackdrop(movie.genre)) : "";
  const [imgSrc, setImgSrc] = React.useState<string>(initialSrc);

  React.useEffect(() => {
    if (movie) {
      setImgSrc(movie.backdrop_url || movie.poster_url || getDynamicFallbackBackdrop(movie.genre));
    }
  }, [movie]);

  if (!movie) {
    return (
      <div className="h-[75vh] min-h-[500px] w-full bg-white flex items-center justify-center text-zinc-500 font-mono text-sm">
        No active featured movie
      </div>
    );
  }

  return (
    <div id="hero-banner" className="relative h-[85vh] min-h-[600px] w-full overflow-hidden bg-white">
      
      {/* Background Graphic with visual darkening gradients to ensure textual readability */}
      <div className="absolute inset-0">
        <img
          src={imgSrc || null}
          alt={movie.title}
          referrerPolicy="no-referrer"
          onError={() => setImgSrc(getDynamicFallbackBackdrop(movie.genre))}
          className="w-full h-full object-cover object-top opacity-60 saturate-125 scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/85 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10" />
      </div>

      {/* Content */}
      <div className="absolute bottom-20 left-0 right-0 z-20 max-w-7xl mx-auto px-4 md:px-8">
        <div className="max-w-2xl text-left drop-shadow-sm">
          
          {/* Rating Tag */}
          <div className="flex items-center space-x-2 mb-3">
            <span className="bg-[#F5C518] text-black font-black text-[10px] uppercase font-sans tracking-widest px-2.5 py-0.5 rounded shadow">
              TOP 10 TODAY
            </span>
            <div className="flex items-center text-yellow-600 font-bold text-sm">
              <span className="mr-1">★</span> {movie.rating.toFixed(1)}
              <span className="text-zinc-500 font-normal text-xs ml-1">({movie.votes.toLocaleString()} votes)</span>
            </div>
          </div>

          {/* Title with tracking-tight Display Typography */}
          <h1 className="text-4xl md:text-6xl font-sans font-black tracking-tighter text-zinc-950 mb-4 uppercase drop-shadow-sm leading-tight">
            {movie.title}
          </h1>

          {/* Tags & Metadata Row */}
          <div className="flex flex-wrap gap-2 text-zinc-600 text-xs mb-4 items-center">
            <span className="font-semibold text-zinc-800 bg-zinc-100 border border-zinc-200/60 px-2 py-0.5 rounded shadow-sm">
              {movie.year}
            </span>
            <span className="border-l border-zinc-300 h-3" />
            <span>{movie.runtime} min</span>
            <span className="border-l border-zinc-300 h-3" />
            <span>{movie.language}</span>
            <span className="border-l border-zinc-300 h-3" />
            <span className="text-red-600 font-bold">{movie.genre}</span>
          </div>

          {/* Synopsis */}
          <p className="text-sm md:text-base text-zinc-700 leading-relaxed mb-6 max-w-xl font-normal">
            {movie.description}
          </p>

          {/* Click actions */}
          <div className="flex items-center gap-4 pt-2">
            
            <button
              onClick={() => onMovieClick(movie)}
              className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded font-bold hover:bg-red-700 transition-all duration-200 active:scale-95 cursor-pointer shadow-lg"
              id="hero-play-btn"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Play</span>
            </button>

            <button
              onClick={() => onWatchlistToggle(movie)}
              className={`flex items-center gap-2 bg-zinc-100 border border-zinc-200 text-zinc-850 px-6 py-2.5 rounded font-bold hover:bg-zinc-200 transition-all duration-200 active:scale-95 cursor-pointer ${
                isInWatchlist ? "ring-2 ring-[#F5C518] text-[#F5C518]" : ""
              }`}
              id="hero-watchlist-btn"
            >
              {isInWatchlist ? (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>In List</span>
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  <span>My List</span>
                </>
              )}
            </button>

            <button
              onClick={() => onMovieClick(movie)}
              className="flex items-center gap-2 bg-zinc-100 border border-zinc-200 text-zinc-850 px-6 py-2.5 rounded font-bold hover:bg-zinc-200 transition-all duration-200 cursor-pointer"
            >
              <Info className="w-5 h-5" />
              <span>More Info</span>
            </button>

          </div>

          {/* Dynamic Directors & Primary Cast line */}
          <div className="mt-8 text-xs text-zinc-500 font-sans border-t border-zinc-200 pt-4 flex gap-6">
            <div>
              <span className="text-zinc-400 uppercase font-semibold block mb-0.5">Director</span>
              <span className="text-zinc-800 font-semibold">{movie.director}</span>
            </div>
            <div>
              <span className="text-zinc-400 uppercase font-semibold block mb-0.5">Starring</span>
              <span className="text-zinc-800 font-semibold truncate max-w-xs block">{movie.cast}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Decorative linear edge shading gradient at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent pointer-events-none" />
    </div>
  );
}
