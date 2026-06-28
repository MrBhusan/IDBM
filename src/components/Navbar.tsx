/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Search, Film, Heart, Bookmark, User, LogOut, Settings, BarChart2, Check } from "lucide-react";
import { User as UserType, Movie } from "../types.ts";
import MoviePoster from "./MoviePoster.tsx";

interface NavbarProps {
  user: UserType | null;
  onAuthClick: () => void;
  onLogout: () => void;
  currentTab: string;
  onTabChange: (tab: string) => void;
  query: string;
  onQueryChange: (q: string) => void;
  favorites: Movie[];
  watchlist: Movie[];
  onMovieClick: (m: Movie) => void;
}

export default function Navbar({
  user,
  onAuthClick,
  onLogout,
  currentTab,
  onTabChange,
  query,
  onQueryChange,
  favorites,
  watchlist,
  onMovieClick
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [showFavsDropdown, setShowFavsDropdown] = useState(false);
  const [showWatchlistDropdown, setShowWatchlistDropdown] = useState(false);

  // Monitor screen scrolls for translucent effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      id="app-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white/95 shadow-md backdrop-blur-md py-3.5 border-b border-zinc-200" : "bg-gradient-to-b from-white via-white/80 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
        
        {/* Logo / Title */}
        <div 
          onClick={() => onTabChange("home")}
          className="flex items-center space-x-2.5 cursor-pointer group"
          id="nav-logo"
        >
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/6/69/IMDB_Logo_2016.svg" 
            alt="IMDb Logo" 
            className="h-8 rounded" 
            referrerPolicy="no-referrer"
          />
          <span className="font-sans font-black text-xl tracking-tighter text-zinc-900 group-hover:text-red-600 uppercase sm:block hidden transition-colors duration-200">
            Movies &amp; Series
          </span>
        </div>

        {/* Navigation Categories */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-semibold text-zinc-650 ml-8 flex-1">
          <button
            onClick={() => onTabChange("home")}
            className={`hover:text-black transition-colors py-1 relative cursor-pointer ${
              currentTab === "home" ? "text-zinc-950 font-black" : "text-zinc-600"
            }`}
          >
            Home
            {currentTab === "home" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-full" />
            )}
          </button>
          <button
            onClick={() => onTabChange("search")}
            className={`hover:text-black transition-colors py-1 relative cursor-pointer ${
              currentTab === "search" ? "text-zinc-950 font-black" : "text-zinc-600"
            }`}
          >
            Explore & Filters
            {currentTab === "search" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-full" />
            )}
          </button>
          <button
            onClick={() => onTabChange("analytics")}
            className={`hover:text-black transition-colors py-1 relative cursor-pointer ${
              currentTab === "analytics" ? "text-zinc-950 font-black" : "text-zinc-600"
            }`}
          >
            Analytics
            {currentTab === "analytics" && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-full" />
            )}
          </button>
          {user && (
            <button
              onClick={() => onTabChange("profile")}
              className={`hover:text-black transition-colors py-1 relative cursor-pointer ${
                currentTab === "profile" ? "text-zinc-950 font-black" : "text-zinc-600"
              }`}
            >
              My Library
              {currentTab === "profile" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-600 rounded-full" />
              )}
            </button>
          )}
          {user?.isAdmin && (
            <button
              onClick={() => onTabChange("admin")}
              className={`hover:text-red-600 transition-colors py-1 flex items-center space-x-1 relative cursor-pointer ${
                currentTab === "admin" ? "text-red-600 font-black" : "text-zinc-600"
              }`}
              id="nav-admin-btn"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Admin</span>
              {currentTab === "admin" && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500 rounded-full" />
              )}
            </button>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center space-x-4">
          
          {/* Quick Search */}
          <div className="relative md:w-64 max-w-xs" id="nav-search-box">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-zinc-400" />
            </span>
            <input
              type="text"
              placeholder="Titles, actors, genres..."
              value={query}
              onChange={(e) => {
                onQueryChange(e.target.value);
                if (currentTab !== "search") onTabChange("search");
              }}
              className="w-full bg-zinc-100 border border-zinc-200 focus:border-red-650 rounded-full pl-9 pr-4 py-1.5 text-xs text-zinc-900 focus:outline-none focus:ring-1 focus:ring-red-650 placeholder-zinc-400 transition-all duration-200"
            />
          </div>

          {user && (
            <>
              {/* Favorites dropdown */}
              <div className="relative" id="nav-favorites">
                <button
                  onClick={() => {
                    setShowFavsDropdown(!showFavsDropdown);
                    setShowWatchlistDropdown(false);
                  }}
                  className="relative p-2 text-zinc-650 hover:text-red-600 transition-colors cursor-pointer"
                  aria-label="Favorites"
                >
                  <Heart className="w-5 h-5" />
                  {favorites.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-600 text-[10px] font-bold text-white rounded-full w-4 h-4 flex items-center justify-center">
                      {favorites.length}
                    </span>
                  )}
                </button>

                {showFavsDropdown && (
                  <div className="absolute right-0 mt-3 w-80 bg-white border border-zinc-200 rounded-lg shadow-2xl z-50 py-3 text-zinc-850 divide-y divide-zinc-100 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 pb-2 font-bold text-sm text-zinc-500 flex items-center justify-between border-b border-zinc-100 mb-1">
                      <span>Favorites ({favorites.length})</span>
                      <button 
                        onClick={() => { setShowFavsDropdown(false); onTabChange("profile"); }}
                        className="text-xs text-red-600 hover:text-red-500 font-bold cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                    <div className="max-h-60 overflow-y-auto pt-1 divide-y divide-zinc-100">
                      {favorites.length === 0 ? (
                        <div className="p-4 text-center text-xs text-zinc-400">
                          Your favorites list is empty
                        </div>
                      ) : (
                        favorites.map((m) => (
                          <div
                            key={m.movie_id}
                            onClick={() => {
                              onMovieClick(m);
                              setShowFavsDropdown(false);
                            }}
                            className="flex items-center space-x-3 p-3 hover:bg-zinc-50 cursor-pointer transition-colors"
                          >
                            <MoviePoster
                              title={m.title}
                              year={m.year}
                              src={m.poster_url}
                              alt={m.title}
                              referrerPolicy="no-referrer"
                              className="w-9 h-12 object-cover rounded bg-zinc-100"
                            />
                            <div className="flex-1 min-w-0 text-left">
                              <h4 className="text-xs font-bold text-zinc-900 truncate">{m.title}</h4>
                              <p className="text-[10px] text-zinc-500 truncate">{m.genre}</p>
                              <p className="text-[10px] text-yellow-600 font-semibold">★ {m.rating}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Watchlist dropdown */}
              <div className="relative" id="nav-watchlist">
                <button
                  onClick={() => {
                    setShowWatchlistDropdown(!showWatchlistDropdown);
                    setShowFavsDropdown(false);
                  }}
                  className="relative p-2 text-zinc-650 hover:text-red-600 transition-colors cursor-pointer"
                  aria-label="Watchlist"
                >
                  <Bookmark className="w-5 h-5" />
                  {watchlist.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-600 text-[10px] font-bold text-white rounded-full w-4 h-4 flex items-center justify-center">
                      {watchlist.length}
                    </span>
                  )}
                </button>

                {showWatchlistDropdown && (
                  <div className="absolute right-0 mt-3 w-80 bg-white border border-zinc-200 rounded-lg shadow-2xl z-50 py-3 text-zinc-850 divide-y divide-zinc-100 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 pb-2 font-bold text-sm text-zinc-500 flex items-center justify-between border-b border-zinc-100 mb-1">
                      <span>Watchlist ({watchlist.length})</span>
                      <button 
                        onClick={() => { setShowWatchlistDropdown(false); onTabChange("profile"); }}
                        className="text-xs text-red-600 hover:text-red-500 font-bold cursor-pointer"
                      >
                        Manage
                      </button>
                    </div>
                    <div className="max-h-60 overflow-y-auto pt-1 divide-y divide-zinc-100">
                      {watchlist.length === 0 ? (
                        <div className="p-4 text-center text-xs text-zinc-400">
                          Your watchlist is empty
                        </div>
                      ) : (
                        watchlist.map((m) => (
                          <div
                            key={m.movie_id}
                            onClick={() => {
                              onMovieClick(m);
                              setShowWatchlistDropdown(false);
                            }}
                            className="flex items-center space-x-3 p-3 hover:bg-zinc-50 cursor-pointer transition-colors"
                          >
                            <MoviePoster
                              title={m.title}
                              year={m.year}
                              src={m.poster_url}
                              alt={m.title}
                              referrerPolicy="no-referrer"
                              className="w-9 h-12 object-cover rounded bg-zinc-100"
                            />
                            <div className="flex-1 min-w-0 text-left">
                              <h4 className="text-xs font-bold text-zinc-900 truncate">{m.title}</h4>
                              <p className="text-[10px] text-zinc-500 truncate">{m.genre}</p>
                              <p className="text-[10px] text-zinc-400">Year: {m.year}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* User Profile / Login */}
          {user ? (
            <div className="flex items-center space-x-2 border-l border-zinc-200 pl-4" id="nav-user-profile">
              <div 
                onClick={() => onTabChange("profile")}
                className="flex items-center space-x-2 cursor-pointer group"
              >
                <div className="w-8 h-8 rounded-full bg-red-600/10 border border-red-600 flex items-center justify-center text-red-600 font-bold text-xs uppercase group-hover:bg-red-600 group-hover:text-white transition-all duration-200">
                  {user.username.slice(0, 2)}
                </div>
                <div className="text-left hidden lg:block text-left">
                  <p className="text-xs font-bold text-zinc-800 group-hover:text-zinc-950 transition-colors truncate max-w-[100px]">{user.username}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{user.isAdmin ? "Administrator" : "User"}</p>
                </div>
              </div>
              <button
                onClick={onLogout}
                className="p-2 text-zinc-400 hover:text-red-600 transition-colors cursor-pointer"
                title="Logout"
                id="btn-logout"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={onAuthClick}
              className="bg-red-650 hover:bg-red-700 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg hover:shadow-red-900/40 transition-all duration-200 active:scale-95 cursor-pointer flex items-center space-x-1.5"
              id="btn-login-trigger"
            >
              <User className="w-3.5 h-3.5" />
              <span>Login</span>
            </button>
          )}

        </div>
      </div>
    </header>
  );
}
