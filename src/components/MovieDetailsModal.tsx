/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { X, Heart, Bookmark, Star, Clock, Globe, Award, Clapperboard, BookOpen, Users, Play, ChevronRight } from "lucide-react";
import { Movie } from "../types.ts";
import MoviePoster from "./MoviePoster.tsx";

interface MovieDetailsModalProps {
  movie: Movie | null;
  onClose: () => void;
  onMovieClick: (m: Movie) => void;
  onFavoriteToggle: (m: Movie) => void;
  onWatchlistToggle: (m: Movie) => void;
  isFavorite: boolean;
  isInWatchlist: boolean;
}

export default function MovieDetailsModal({
  movie,
  onClose,
  onMovieClick,
  onFavoriteToggle,
  onWatchlistToggle,
  isFavorite,
  isInWatchlist
}: MovieDetailsModalProps) {
  const [similarMovies, setSimilarMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [trailerPlaying, setTrailerPlaying] = useState(false);
  const [trailerUrl, setTrailerUrl] = useState<string | null>(null);
  const [trailerLoading, setTrailerLoading] = useState(false);
  const [trailerError, setTrailerError] = useState<string | null>(null);

  // Load recommended movies from the server Recommendation Engine when the active movie changes
  useEffect(() => {
    if (!movie) return;

    setLoading(true);
    setTrailerPlaying(false);
    setTrailerUrl(null);
    setTrailerLoading(false);
    setTrailerError(null);
    fetch(`/api/movies/recommend/${movie.movie_id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Recommendation endpoint failed");
        return res.json();
      })
      .then((data) => {
        setSimilarMovies(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed fetching recommendations:", err);
        setSimilarMovies([]);
        setLoading(false);
      });
  }, [movie]);

  // Fetch YouTube trailer URL when player mode is activated
  useEffect(() => {
    if (trailerPlaying && !trailerUrl && movie) {
      setTrailerLoading(true);
      setTrailerError(null);
      fetch(`/api/movies/${movie.movie_id}/trailer`)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load trailer");
          return res.json();
        })
        .then((data) => {
          if (data.trailer_url) {
            setTrailerUrl(data.trailer_url);
          } else {
            setTrailerError("Trailer currently unavailable");
          }
          setTrailerLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching trailer:", err);
          setTrailerError("Trailer currently unavailable");
          setTrailerLoading(false);
        });
    }
  }, [trailerPlaying, movie, trailerUrl]);

  if (!movie) return null;

  return (
    <div
      id="movie-details-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
    >
      <div 
         id="movie-details-container"
        className="relative bg-white border border-zinc-200 w-full max-w-5xl rounded-xl overflow-hidden shadow-2xl my-8 animate-in zoom-in-95 duration-200"
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-40 bg-white hover:bg-red-650 hover:text-white text-zinc-700 p-2.5 rounded-full transition-all duration-200 cursor-pointer shadow border border-zinc-200"
          aria-label="Close"
          id="btn-close-modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Video Banner Frame */}
        <div id="modal-banner" className="relative h-64 md:h-96 w-full bg-black overflow-hidden">
          {trailerPlaying ? (
            <div className="absolute inset-0 bg-black z-20 flex flex-col items-center justify-center">
              {trailerLoading ? (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 border-4 border-[#F5C518] border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="font-mono text-xs text-[#F5C518] uppercase tracking-widest font-bold">CONNECTING TO STREAMING SOURCE...</p>
                  <p className="text-stone-300 font-sans text-sm mt-1">Starting cinematic render stream of {movie.title}</p>
                  <button 
                    onClick={() => setTrailerPlaying(false)}
                    className="mt-6 text-xs text-black hover:text-black border border-white/10 bg-[#F5C518] hover:bg-[#E2B30F] px-4 py-2 rounded-md font-bold transition-all cursor-pointer"
                  >
                    Cancel Trailer
                  </button>
                </div>
              ) : trailerError ? (
                <div className="flex flex-col items-center justify-center p-6 text-center">
                  <Clapperboard className="w-16 h-16 text-zinc-600 mb-4 animate-pulse" />
                  <p className="font-mono text-xs text-red-500 font-bold uppercase tracking-widest">Trailer currently unavailable</p>
                  <p className="text-zinc-500 text-xs mt-1">Unable to stream movie preview. Check your API key configuration or try again.</p>
                  <button 
                    onClick={() => setTrailerPlaying(false)}
                    className="mt-6 text-xs text-stone-300 bg-zinc-900 border border-white/10 hover:bg-zinc-800 px-4 py-2 rounded-md font-bold transition-all cursor-pointer"
                  >
                    Go Back
                  </button>
                </div>
              ) : (
                <div className="relative w-full h-full">
                  <iframe
                    src={`${trailerUrl}?autoplay=1&rel=0`}
                    title={`${movie.title} Official Trailer`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                  />
                  {/* Exit Video Button */}
                  <button
                    onClick={() => setTrailerPlaying(false)}
                    className="absolute top-4 left-4 z-30 bg-black/80 hover:bg-black border border-white/15 text-stone-200 hover:text-white px-3 py-1.5 rounded-md text-xs font-bold transition-all shadow-lg flex items-center space-x-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Exit Video</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <img
                src={(movie.backdrop_url || movie.poster_url) || null}
                alt={movie.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              
              {/* Play Badge Trigger */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  onClick={() => setTrailerPlaying(true)}
                  className="bg-[#F5C518] hover:bg-[#E2B30F] hover:scale-105 active:scale-95 text-black w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-200 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-black text-black translate-x-0.5" />
                </button>
              </div>
            </>
          )}

          {/* Quick Header Overlay */}
          <div className="absolute bottom-6 left-6 right-6 text-left flex flex-col md:flex-row md:items-end justify-between gap-4 z-10">
            <div>
              <div className="flex items-center space-x-2 text-[10px] uppercase font-black tracking-widest text-[#F5C518] bg-[#F5C518]/10 border border-[#F5C518]/20 px-2 py-0.5 rounded w-max mb-1">
                FEATURED SELECTION
              </div>
              <h2 className="text-xl md:text-3xl font-sans font-black text-white uppercase tracking-tight">
                {movie.title}
              </h2>
            </div>
            
            {/* Quick Actions */}
            <div className="flex items-center space-x-3">
              <button
                onClick={() => onFavoriteToggle(movie)}
                className={`flex items-center space-x-1.5 text-xs font-bold px-4 py-2 rounded-md border transition-all duration-200 cursor-pointer ${
                  isFavorite
                    ? "bg-[#F5C518] border-transparent text-black"
                    : "bg-black/60 border-white/10 text-stone-300 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isFavorite ? "fill-black" : ""}`} />
                <span>{isFavorite ? "Loved" : "Favorite"}</span>
              </button>

              <button
                onClick={() => onWatchlistToggle(movie)}
                className={`flex items-center space-x-1.5 text-xs font-bold px-4 py-2 rounded-md border transition-all duration-200 cursor-pointer ${
                  isInWatchlist
                    ? "bg-[#F5C518] border-transparent text-black"
                    : "bg-black/60 border-white/10 text-stone-300 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isInWatchlist ? "fill-black" : ""}`} />
                <span>{isInWatchlist ? "In Watchlist" : "Watchlist"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Content Box */}
        <div id="modal-content" className="p-6 text-left grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Column Left (Poster and spec highlights) */}
          <div className="lg:col-span-1 space-y-4">
            <MoviePoster
              title={movie.title}
              year={movie.year}
              src={movie.poster_url}
              alt={movie.title}
              referrerPolicy="no-referrer"
              className="w-full h-80 object-cover rounded-md bg-zinc-100 border border-zinc-200 shadow-lg"
            />
            
            {/* Spec Sheet Table */}
            <div className="bg-zinc-50 rounded-md p-4 border border-zinc-200 grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-center space-x-2 text-zinc-500">
                <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500 stroke-none" />
                <span className="font-semibold text-zinc-700">Rating:</span>
              </div>
              <div className="text-right font-bold text-yellow-600">{movie.rating} / 10</div>

              <div className="flex items-center space-x-2 text-zinc-500">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                <span className="font-semibold text-zinc-700">Runtime:</span>
              </div>
              <div className="text-right text-zinc-800">{movie.runtime} min</div>

              <div className="flex items-center space-x-2 text-zinc-500">
                <Globe className="w-3.5 h-3.5 text-zinc-500" />
                <span className="font-semibold text-zinc-700">Origin:</span>
              </div>
              <div className="text-right text-zinc-800 truncate">{movie.country}</div>

              <div className="flex items-center space-x-2 text-zinc-500">
                <Globe className="w-3.5 h-3.5 text-zinc-500" />
                <span className="font-semibold text-zinc-700">Language:</span>
              </div>
              <div className="text-right text-zinc-800">{movie.language}</div>

              <div className="flex items-center space-x-2 text-zinc-500 col-span-2 border-t border-zinc-200 pt-2 text-[10px]">
                <span className="text-zinc-500 font-bold tracking-wider uppercase">Vote Pool:</span>
                <span className="text-zinc-600 font-medium ml-auto">{movie.votes.toLocaleString()} votes</span>
              </div>
            </div>
          </div>

          {/* Column Right (Movie Synopsis, Crew, and Content similarities) */}
          <div className="lg:col-span-2 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              
              {/* Description */}
              <div>
                <h3 className="text-zinc-400 uppercase text-[10px] font-bold tracking-wider mb-2">Synopsis</h3>
                <p className="text-zinc-800 leading-relaxed text-sm md:text-base font-medium">
                  {movie.description}
                </p>
              </div>

              {/* Genre Pills */}
              <div>
                <h3 className="text-zinc-400 uppercase text-[10px] font-bold tracking-wider mb-2">Genres</h3>
                <div className="flex flex-wrap gap-1.5">
                  {movie.genre.split(",").map((g, index) => (
                    <span
                      key={index}
                      className="bg-zinc-50 border border-zinc-200 hover:border-red-650 text-zinc-600 hover:text-red-600 px-3 py-1 rounded text-xs font-bold tracking-wide transition-colors"
                    >
                      {g.trim()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Creative Cast & Crew */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-zinc-200 pt-4 text-xs">
                
                <div className="flex items-start space-x-2">
                  <Clapperboard className="w-4 h-4 text-red-650 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-zinc-400 font-bold block uppercase text-[9px] tracking-wide">Director</span>
                    <span className="text-zinc-800 font-semibold">{movie.director}</span>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <BookOpen className="w-4 h-4 text-red-650 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-zinc-400 font-bold block uppercase text-[9px] tracking-wide">Writers</span>
                    <span className="text-zinc-800 font-semibold">{movie.writer}</span>
                  </div>
                </div>

                <div className="col-span-1 md:col-span-2 flex items-start space-x-2 border-t border-zinc-200 pt-3">
                  <Users className="w-4 h-4 text-red-650 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-zinc-400 font-bold block uppercase text-[9px] tracking-wide">Starring Cast</span>
                    <span className="text-zinc-700 font-medium leading-relaxed">{movie.cast}</span>
                  </div>
                </div>

              </div>

            </div>

            {/* Content-Based Similarity Recommendations */}
            <div className="border-t border-zinc-200 pt-6 mt-6">
              <div className="flex items-center justify-between mb-3.5">
                <div className="text-left font-sans font-black text-sm text-zinc-900 uppercase tracking-widest flex items-center">
                  <Award className="w-4 h-4 text-red-650 mr-1.5" />
                  <span>Recommended Similar Movies</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono">AI CONTENT VECTOR SIMILARITY</span>
              </div>

              {loading ? (
                <div className="flex items-center justify-center py-8 space-x-2 text-zinc-500 font-mono text-xs">
                  <div className="w-4 h-4 border-2 border-red-650 border-t-transparent rounded-full animate-spin" />
                  <span>COMPUTING SIMILARITY VECTORS...</span>
                </div>
              ) : similarMovies.length === 0 ? (
                <p className="text-xs text-zinc-500 italic">No similar contents mapped</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {similarMovies.slice(0, 3).map((similar) => (
                    <div
                      key={similar.movie_id}
                      onClick={() => onMovieClick(similar)}
                      className="group flex flex-col bg-zinc-50 hover:bg-white border border-zinc-200 hover:border-red-650/30 rounded p-2 text-left cursor-pointer transition-all duration-200 shadow-sm"
                    >
                      <MoviePoster
                        title={similar.title}
                        year={similar.year}
                        src={similar.poster_url}
                        alt={similar.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-24 object-cover object-top rounded bg-zinc-100 group-hover:opacity-85 transition-opacity"
                      />
                      <div className="mt-2 text-left min-w-0">
                        <h4 className="text-[11px] font-bold text-zinc-800 truncate group-hover:text-red-650 transition-colors">{similar.title}</h4>
                        <div className="flex items-center justify-between text-[9px] text-zinc-500 font-medium mt-0.5">
                          <span className="text-yellow-600 font-semibold">★ {similar.rating}</span>
                          <span>{similar.year}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
