/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Film, Sparkles, Star, Search, Filter, SlidersHorizontal, Heart, Clock, Award, Info, RefreshCw } from "lucide-react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { auth, db } from "./firebase.ts";
import { Movie, User, SearchFilters } from "./types.ts";
import Navbar from "./components/Navbar.tsx";
import Hero from "./components/Hero.tsx";
import MovieCard from "./components/MovieCard.tsx";
import MovieDetailsModal from "./components/MovieDetailsModal.tsx";
import AuthModal from "./components/AuthModal.tsx";
import AnalyticsDashboard from "./components/AnalyticsDashboard.tsx";
import AISearch from "./components/AISearch.tsx";
import AdminDashboard from "./components/AdminDashboard.tsx";
import AuthGate from "./components/AuthGate.tsx";

export default function App() {
  // Session & User States — initialized as null; Firebase restores the session
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [currentTab, setCurrentTab] = useState<string>("home");
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Movie collections
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loadingMovies, setLoadingMovies] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Personal Lists
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const [watchlist, setWatchlist] = useState<Movie[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Movie[]>([]);

  // Search & Filtration States
  const [query, setQuery] = useState("");
  const [aiNlQuery, setAiNlQuery] = useState<string | null>(null);
  
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({
    genre: "",
    ratingMin: undefined,
    yearMin: undefined,
    yearMax: undefined,
    language: "",
    sortBy: "rating",
  });

  // Unique elements for filter dropdowns extracted dynamically
  const genresList = ["Action", "Sci-Fi", "Adventure", "Crime", "Drama", "Thriller", "Comedy", "Animation", "Fantasy", "Romance", "Horror", "Mystery", "Biography", "Western"];
  const languagesList = ["English", "Japanese", "Korean", "French", "Spanish", "Portuguese"];

  // Fetch movies from API based on active search and filter settings
  const fetchMoviesFiltered = () => {
    setLoadingMovies(true);
    const params = new URLSearchParams();
    
    // Add active search parameter (from AI Search or standard query bar)
    if (query.trim()) params.append("query", query);
    else if (activeFilters.query) params.append("query", activeFilters.query);

    if (activeFilters.genre) params.append("genre", activeFilters.genre);
    if (activeFilters.ratingMin !== undefined) params.append("ratingMin", String(activeFilters.ratingMin));
    if (activeFilters.yearMin !== undefined) params.append("yearMin", String(activeFilters.yearMin));
    if (activeFilters.yearMax !== undefined) params.append("yearMax", String(activeFilters.yearMax));
    if (activeFilters.language) params.append("language", activeFilters.language);
    if (activeFilters.sortBy) params.append("sortBy", activeFilters.sortBy);

    fetch(`/api/movies?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error("Filters failed");
        return res.json();
      })
      .then((data) => {
        setMovies(data);
        setLoadingMovies(false);
      })
      .catch((err) => {
        console.error("Failed loading filtered database:", err);
        setLoadingMovies(false);
      });
  };

  // Trigger loading movie collection
  useEffect(() => {
    fetchMoviesFiltered();
  }, [activeFilters, query]);

  // Load personal collections from Firestore whenever the user logs in/out
  const fetchPersonalCollections = async () => {
    if (!user) {
      setFavorites([]);
      setWatchlist([]);
      setRecentlyViewed([]);
      return;
    }

    try {
      // Read the user's Firestore document
      const userDocRef = doc(db, "users", user.id);
      const userSnap = await getDoc(userDocRef);
      const data = userSnap.exists() ? userSnap.data() : {};

      const favoriteIds: string[] = data.favorites || [];
      const watchlistIds: string[] = data.watchlist || [];
      const recentlyViewedIds: string[] = data.recentlyViewed || [];

      // Resolve movie IDs → full Movie objects using the movies API
      const res = await fetch("/api/movies");
      if (!res.ok) throw new Error("Failed to fetch movies for collection resolution");
      const allMovies: Movie[] = await res.json();

      setFavorites(
        favoriteIds
          .map((id) => allMovies.find((m) => m.movie_id === id))
          .filter((m): m is Movie => !!m)
      );
      setWatchlist(
        watchlistIds
          .map((id) => allMovies.find((m) => m.movie_id === id))
          .filter((m): m is Movie => !!m)
      );
      setRecentlyViewed(
        recentlyViewedIds
          .slice(0, 10)
          .map((id) => allMovies.find((m) => m.movie_id === id))
          .filter((m): m is Movie => !!m)
      );
    } catch (err) {
      console.error("Firestore personal collections error:", err);
    }
  };

  useEffect(() => {
    fetchPersonalCollections();
  }, [user]);

  // Auth helper callbacks
  const handleAuthSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem("imdb_user_session", JSON.stringify(loggedInUser));
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Firebase sign-out error:", err);
    }
    setUser(null);
    localStorage.removeItem("imdb_user_session");
    setCurrentTab("home");
  };

  // Restore Firebase Auth session on mount
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Re-sync with local DB to get isAdmin flag and local user id
        try {
          const syncResponse = await fetch("/api/auth/firebase-sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: firebaseUser.uid,
              username: firebaseUser.displayName || firebaseUser.email?.split("@")[0],
              email: firebaseUser.email,
            }),
          });
          if (syncResponse.ok) {
            const syncData = await syncResponse.json();
            setUser(syncData.user);
            localStorage.setItem("imdb_user_session", JSON.stringify(syncData.user));
          }
        } catch (err) {
          console.error("Session restore error:", err);
        }
      } else {
        // No Firebase session — clear local state
        setUser(null);
        localStorage.removeItem("imdb_user_session");
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Movie Click - opens modal details and tracks recently viewed in Firestore
  const handleMovieOpenDetails = (clickedMovie: Movie) => {
    setSelectedMovie(clickedMovie);

    if (user) {
      // Optimistic UI update — move this movie to front of recently viewed
      setRecentlyViewed((prev) => {
        const filtered = prev.filter((m) => m.movie_id !== clickedMovie.movie_id);
        return [clickedMovie, ...filtered].slice(0, 10);
      });

      // Persist to Firestore: read → deduplicate → prepend → write back
      const userDocRef = doc(db, "users", user.id);
      getDoc(userDocRef)
        .then((snap) => {
          const existing: string[] = snap.exists() ? snap.data().recentlyViewed || [] : [];
          const updated = [
            clickedMovie.movie_id,
            ...existing.filter((id) => id !== clickedMovie.movie_id),
          ].slice(0, 20);
          return setDoc(userDocRef, { recentlyViewed: updated }, { merge: true });
        })
        .catch((err) => console.error("Firestore recently viewed error:", err));
    }
  };

  // Favorite quick toggle — writes directly to Firestore
  const handleFavoriteToggle = async (movie: Movie) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const userDocRef = doc(db, "users", user.id);
    const isFav = favorites.some((f) => f.movie_id === movie.movie_id);

    // Optimistic UI update
    if (isFav) {
      setFavorites((prev) => prev.filter((f) => f.movie_id !== movie.movie_id));
    } else {
      setFavorites((prev) => [...prev, movie]);
    }

    try {
      if (isFav) {
        await updateDoc(userDocRef, { favorites: arrayRemove(movie.movie_id) });
      } else {
        await setDoc(userDocRef, { favorites: arrayUnion(movie.movie_id) }, { merge: true });
      }
    } catch (err) {
      console.error("Firestore favorite toggle error:", err);
      // Roll back optimistic update on failure
      fetchPersonalCollections();
    }
  };

  // Watchlist quick toggle — writes directly to Firestore
  const handleWatchlistToggle = async (movie: Movie) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const userDocRef = doc(db, "users", user.id);
    const isInWL = watchlist.some((w) => w.movie_id === movie.movie_id);

    // Optimistic UI update
    if (isInWL) {
      setWatchlist((prev) => prev.filter((w) => w.movie_id !== movie.movie_id));
    } else {
      setWatchlist((prev) => [...prev, movie]);
    }

    try {
      if (isInWL) {
        await updateDoc(userDocRef, { watchlist: arrayRemove(movie.movie_id) });
      } else {
        await setDoc(userDocRef, { watchlist: arrayUnion(movie.movie_id) }, { merge: true });
      }
    } catch (err) {
      console.error("Firestore watchlist toggle error:", err);
      // Roll back optimistic update on failure
      fetchPersonalCollections();
    }
  };

  // AI filters parsed callback
  const handleAIFiltersParsed = (filters: SearchFilters, nlQueryText: string) => {
    setAiNlQuery(nlQueryText);
    setActiveFilters(filters);
    setCurrentTab("search"); // switch to explorer instantly
  };

  // Filter Resets
  const handleResetFilters = () => {
    setQuery("");
    setAiNlQuery(null);
    setActiveFilters({
      genre: "",
      ratingMin: undefined,
      yearMin: undefined,
      yearMax: undefined,
      language: "",
      sortBy: "rating",
    });
  };

  // Curate banner selections
  const heroMovie = movies.find((m) => m.movie_id === "m3") || movies[0];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Restoring session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthGate onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="bg-white min-h-screen text-zinc-850 flex flex-col justify-between font-sans selection:bg-red-650 selection:text-white pb-0">
      
      {/* Navbar overlay */}
      <Navbar
        user={user}
        onAuthClick={() => setShowAuthModal(true)}
        onLogout={handleLogout}
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        query={query}
        onQueryChange={(q) => {
          setQuery(q);
          if (q) setAiNlQuery(null); // Overwrite AI with manual terms
        }}
        favorites={favorites}
        watchlist={watchlist}
        onMovieClick={handleMovieOpenDetails}
      />

      {/* Main viewport panels */}
      <main className="flex-1 w-full bg-white pb-16">
        
        {currentTab === "home" && (
          <div className="space-y-12 animate-in fade-in duration-300">
            {/* Immersive cinematic Hero space */}
            <Hero
              movie={heroMovie}
              onMovieClick={handleMovieOpenDetails}
              onWatchlistToggle={handleWatchlistToggle}
              isInWatchlist={watchlist.some((w) => w.movie_id === heroMovie?.movie_id)}
            />

            {/* AI Prompts block */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4">
              <AISearch onFiltersParsed={handleAIFiltersParsed} />
            </div>

            {/* Main Content Rows */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-12 pb-12">
              
              {/* Row 1: Top Rated Masterpieces */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-left">
                  <div className="space-y-1">
                    <h2 className="font-sans font-black text-sm text-zinc-900 uppercase tracking-widest flex items-center">
                      <Star className="w-4 h-4 text-yellow-600 fill-yellow-600 mr-1.5 stroke-none" />
                      <span>Top Rated Masterpieces</span>
                    </h2>
                    <p className="text-[10px] text-stone-500 font-semibold uppercase">IMDb rating exceeding 8.5 stars</p>
                  </div>
                </div>

                {loadingMovies ? (
                  <div className="text-center py-10 text-stone-500 text-xs font-mono">LOADING MASTERPIECES ROW...</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {movies
                      .filter((m) => m.rating >= 8.6)
                      .slice(0, 6)
                      .map((m) => (
                        <MovieCard
                          key={m.movie_id}
                          movie={m}
                          onMovieClick={handleMovieOpenDetails}
                          onFavoriteToggle={handleFavoriteToggle}
                          onWatchlistToggle={handleWatchlistToggle}
                          isFavorite={favorites.some((f) => f.movie_id === m.movie_id)}
                          isInWatchlist={watchlist.some((w) => w.movie_id === m.movie_id)}
                        />
                      ))}
                  </div>
                )}
              </div>

              {/* Row 2: Trending & Popular (high voter counts) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-left">
                  <div className="space-y-1">
                    <h2 className="font-sans font-black text-sm text-zinc-900 uppercase tracking-widest flex items-center">
                      <Award className="w-4.5 h-4.5 text-red-600 mr-1.5" />
                      <span>Trending & Blockbusters</span>
                    </h2>
                    <p className="text-[10px] text-stone-500 font-semibold uppercase">Movies with over a million registered votes</p>
                  </div>
                </div>

                {loadingMovies ? (
                  <div className="text-center py-10 text-stone-500 text-xs font-mono">LOADING BLOCKBUSTERS ROW...</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {movies
                      .filter((m) => m.votes >= 1000000)
                      .slice(0, 6)
                      .map((m) => (
                        <MovieCard
                          key={m.movie_id}
                          movie={m}
                          onMovieClick={handleMovieOpenDetails}
                          onFavoriteToggle={handleFavoriteToggle}
                          onWatchlistToggle={handleWatchlistToggle}
                          isFavorite={favorites.some((f) => f.movie_id === m.movie_id)}
                          isInWatchlist={watchlist.some((w) => w.movie_id === m.movie_id)}
                        />
                      ))}
                  </div>
                )}
              </div>

              {/* Row 3: Modern Anime Selection */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-left">
                  <div className="space-y-1">
                    <h2 className="font-sans font-black text-sm text-zinc-900 uppercase tracking-widest flex items-center">
                      <Film className="w-4.5 h-4.5 text-red-600 mr-1.5" />
                      <span>Japanese Animated Legends</span>
                    </h2>
                    <p className="text-[10px] text-stone-500 font-semibold uppercase">Curated anime from directors like Hayao Miyazaki</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                  {movies
                    .filter((m) => m.genre.includes("Animation") && m.language === "Japanese")
                    .slice(0, 6)
                    .map((m) => (
                      <MovieCard
                        key={m.movie_id}
                        movie={m}
                        onMovieClick={handleMovieOpenDetails}
                        onFavoriteToggle={handleFavoriteToggle}
                        onWatchlistToggle={handleWatchlistToggle}
                        isFavorite={favorites.some((f) => f.movie_id === m.movie_id)}
                        isInWatchlist={watchlist.some((w) => w.movie_id === m.movie_id)}
                      />
                    ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Explore & Filters Tab */}
        {currentTab === "search" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-24 text-left animate-in fade-in duration-300">
            
            {/* Header info */}
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between border-b border-zinc-200 pb-6 gap-4">
              <div>
                <h1 className="text-3xl font-sans font-black uppercase text-zinc-900 tracking-tight flex items-center gap-2">
                  Explore Catalogue
                </h1>
                <p className="text-xs text-stone-500 font-semibold uppercase">
                  Refine the curated IMDb library using metadata tags or instant AI text prompts.
                </p>
              </div>

              {/* Reset filter trigger */}
              <button
                onClick={handleResetFilters}
                className="bg-zinc-100 border border-zinc-200 hover:border-red-500/30 text-zinc-700 hover:text-zinc-950 font-bold text-xs px-4 py-2 rounded-lg flex items-center space-x-1 cursor-pointer transition-all active:scale-95 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Search Filters</span>
              </button>
            </div>

            {/* NL AI Bar integrated in explore */}
            <div className="mb-8">
              <AISearch onFiltersParsed={handleAIFiltersParsed} />
            </div>

            {/* Advanced Selector Widgets */}
            <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-5 mb-8 grid grid-cols-2 md:grid-cols-6 gap-4 text-xs">
              
              {/* Genre select */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest pl-1">Genre</label>
                <select
                  value={activeFilters.genre || ""}
                  onChange={(e) => setActiveFilters({ ...activeFilters, genre: e.target.value })}
                  className="w-full bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-2.5 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-red-650"
                >
                  <option value="">All Genres</option>
                  {genresList.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              {/* Rating split select */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest pl-1">Rating Min</label>
                <select
                  value={activeFilters.ratingMin !== undefined ? String(activeFilters.ratingMin) : ""}
                  onChange={(e) => setActiveFilters({ ...activeFilters, ratingMin: e.target.value ? parseFloat(e.target.value) : undefined })}
                  className="w-full bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-2.5 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-red-650"
                >
                  <option value="">Any Rating</option>
                  <option value="9.0">★ 9.0+ Masterpieces</option>
                  <option value="8.5">★ 8.5+ Highly Rated</option>
                  <option value="8.0">★ 8.0+ Great Hits</option>
                  <option value="7.5">★ 7.5+ Good choices</option>
                </select>
              </div>

              {/* Year Min select */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest pl-1">Released Since</label>
                <select
                  value={activeFilters.yearMin !== undefined ? String(activeFilters.yearMin) : ""}
                  onChange={(e) => setActiveFilters({ ...activeFilters, yearMin: e.target.value ? parseInt(e.target.value, 10) : undefined })}
                  className="w-full bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-2.5 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-red-650"
                >
                  <option value="">Any Year</option>
                  <option value="2020">Recent (2020+)</option>
                  <option value="2010">Last Dec. (2010+)</option>
                  <option value="2000">Millennium (2000+)</option>
                  <option value="1990">Nineties (1990+)</option>
                  <option value="1950">Vintage (1950+)</option>
                </select>
              </div>

              {/* Languages select */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest pl-1">Language</label>
                <select
                  value={activeFilters.language || ""}
                  onChange={(e) => setActiveFilters({ ...activeFilters, language: e.target.value })}
                  className="w-full bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-2.5 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-red-650"
                >
                  <option value="">All Languages</option>
                  {languagesList.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>

              {/* Sort field select */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest pl-1">Sort Field</label>
                <select
                  value={activeFilters.sortBy || "rating"}
                  onChange={(e) => setActiveFilters({ ...activeFilters, sortBy: e.target.value as any })}
                  className="w-full bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-2.5 text-zinc-800 focus:outline-none focus:ring-1 focus:ring-red-650"
                >
                  <option value="rating">By Rating (High-Low)</option>
                  <option value="year">By Year (New-Old)</option>
                  <option value="votes">By Popularity (Votes)</option>
                  <option value="title">By Title (A-Z)</option>
                </select>
              </div>

              {/* Keyword indicators */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest pl-1">Manual Search</label>
                <input
                  type="text"
                  placeholder="Type specs..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-2.5 text-zinc-900 focus:outline-none focus:ring-1 focus:ring-red-650"
                />
              </div>

            </div>

            {/* Filter Results block */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-widest flex items-center">
                  <SlidersHorizontal className="w-4 h-4 text-red-650 mr-1.5" />
                  <span>Showing match results ({movies.length})</span>
                </h3>
                
                {aiNlQuery && (
                  <span className="text-[10.5px] text-zinc-500 italic">Matched AI target: <span className="font-bold text-zinc-700">"{aiNlQuery}"</span></span>
                )}
              </div>

              {loadingMovies ? (
                <div className="flex flex-col items-center justify-center py-24 space-y-3">
                  <div className="w-8 h-8 border-2 border-red-650 border-t-transparent rounded-full animate-spin" />
                  <span className="font-mono text-stone-500 text-[10.5px] uppercase tracking-wider">FILTERING MOVIES ARCHIVE...</span>
                </div>
              ) : movies.length === 0 ? (
                <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-12 text-center text-zinc-500">
                  <p className="text-sm font-semibold mb-2 text-zinc-850">No movies match your criteria</p>
                  <p className="text-xs text-zinc-500">Try backing out some filters or widening searches</p>
                  <button
                    onClick={handleResetFilters}
                    className="mt-4 text-xs text-red-650 hover:text-white border border-red-500/20 bg-red-650/10 px-4 py-1.5 rounded-full inline-block cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6" id="explore-movie-grid">
                  {movies.map((m) => (
                    <MovieCard
                      key={m.movie_id}
                      movie={m}
                      onMovieClick={handleMovieOpenDetails}
                      onFavoriteToggle={handleFavoriteToggle}
                      onWatchlistToggle={handleWatchlistToggle}
                      isFavorite={favorites.some((f) => f.movie_id === m.movie_id)}
                      isInWatchlist={watchlist.some((w) => w.movie_id === m.movie_id)}
                    />
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Analytics Tab */}
        {currentTab === "analytics" && (
          <AnalyticsDashboard onMovieClick={handleMovieOpenDetails} />
        )}

        {/* User Library Profile Tab */}
        {currentTab === "profile" && user && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-24 text-left animate-in fade-in duration-300">
            
            {/* Header / Profile info card */}
            <div className="bg-zinc-50 border border-zinc-200 p-6 rounded-xl mb-12 flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
              <div className="w-20 h-20 rounded-full bg-red-600/10 border-2 border-red-600 flex items-center justify-center text-red-600 font-black text-2xl uppercase tracking-wider shadow-sm">
                {user.username.slice(0, 2)}
              </div>
              <div className="flex-1 space-y-1.5 text-center md:text-left">
                <h1 className="text-2xl font-sans font-black text-zinc-900 uppercase tracking-tight">{user.username}</h1>
                <p className="text-xs font-mono text-zinc-500">ID: {user.id} | Email: {user.email}</p>
                <div className="flex justify-center md:justify-start gap-4 text-xs font-mono pt-2">
                  <span className="bg-white border border-zinc-200 px-2.5 py-1 rounded-md text-zinc-600">
                    Favorites: <strong className="text-red-600">{favorites.length}</strong>
                  </span>
                  <span className="bg-white border border-zinc-200 px-2.5 py-1 rounded-md text-zinc-600">
                    Watchlist: <strong className="text-red-600">{watchlist.length}</strong>
                  </span>
                </div>
              </div>
              
              <button
                onClick={handleLogout}
                className="bg-white border border-zinc-200 hover:border-red-650 text-zinc-650 hover:text-red-600 text-xs font-bold px-4 py-2 rounded-lg cursor-pointer transition-colors shadow-sm"
              >
                Sign Out Session
              </button>
            </div>

            {/* Profile Library tabs */}
            <div className="space-y-12">
              
              {/* Row 1: Favorites List */}
              <div className="space-y-4" id="library-favorites-block">
                <div className="text-left">
                  <h2 className="font-sans font-black text-sm text-zinc-900 uppercase tracking-widest flex items-center">
                    <Heart className="w-4 h-4 text-red-500 fill-red-500 mr-2" />
                    <span>My Loved Favorites ({favorites.length})</span>
                  </h2>
                  <p className="text-[10px] text-stone-500 font-semibold uppercase">Movies flagged as your absolute favorites</p>
                </div>

                {favorites.length === 0 ? (
                  <div className="bg-zinc-50 border border-zinc-200 border-dashed rounded-xl p-8 text-center text-zinc-500 text-xs">
                    Your favorites list is empty. Hover on movie cards and click the heart icon to add them.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {favorites.map((m) => (
                      <MovieCard
                        key={m.movie_id}
                        movie={m}
                        onMovieClick={handleMovieOpenDetails}
                        onFavoriteToggle={handleFavoriteToggle}
                        onWatchlistToggle={handleWatchlistToggle}
                        isFavorite={true}
                        isInWatchlist={watchlist.some((w) => w.movie_id === m.movie_id)}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Row 2: Watchlist list */}
              <div className="space-y-4" id="library-watchlist-block">
                <div className="text-left">
                  <h2 className="font-sans font-black text-sm text-zinc-900 uppercase tracking-widest flex items-center">
                    <Film className="w-4 h-4 text-red-500 mr-2" />
                    <span>My Watching Watchlist ({watchlist.length})</span>
                  </h2>
                  <p className="text-[10px] text-stone-500 font-semibold uppercase">Movies scheduled for upcoming streams</p>
                </div>

                {watchlist.length === 0 ? (
                  <div className="bg-zinc-50 border border-zinc-200 border-dashed rounded-xl p-8 text-center text-zinc-500 text-xs">
                    Watchlist empty. Toggle bookmarks from movie covers to schedule viewings.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {watchlist.map((m) => (
                      <MovieCard
                        key={m.movie_id}
                        movie={m}
                        onMovieClick={handleMovieOpenDetails}
                        onFavoriteToggle={handleFavoriteToggle}
                        onWatchlistToggle={handleWatchlistToggle}
                        isFavorite={favorites.some((f) => f.movie_id === m.movie_id)}
                        isInWatchlist={true}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Row 3: History lists (Recently Viewed) */}
              <div className="space-y-4" id="library-history-block">
                <div className="text-left">
                  <h2 className="font-sans font-black text-sm text-zinc-900 uppercase tracking-widest flex items-center">
                    <Clock className="w-4 h-4 text-red-500 mr-2" />
                    <span>Watch History / Recently Viewed ({recentlyViewed.length})</span>
                  </h2>
                  <p className="text-[10px] text-stone-500 font-bold uppercase">Cached records of files opened in details modal recently</p>
                </div>

                {recentlyViewed.length === 0 ? (
                  <div className="bg-zinc-50 border border-zinc-200 border-dashed rounded-xl p-8 text-center text-zinc-500 text-xs">
                    Open detail modals to populate history records.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {recentlyViewed.map((m) => (
                      <MovieCard
                        key={m.movie_id}
                        movie={m}
                        onMovieClick={handleMovieOpenDetails}
                        onFavoriteToggle={handleFavoriteToggle}
                        onWatchlistToggle={handleWatchlistToggle}
                        isFavorite={favorites.some((f) => f.movie_id === m.movie_id)}
                        isInWatchlist={watchlist.some((w) => w.movie_id === m.movie_id)}
                      />
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

        {/* Administrator Tab */}
        {currentTab === "admin" && user?.isAdmin && (
          <AdminDashboard
            onMovieClick={handleMovieOpenDetails}
            onRefreshMovies={fetchMoviesFiltered}
          />
        )}

      </main>

      {/* Styled Footer */}
      <footer className="bg-zinc-50 border-t border-zinc-200 py-12 text-center text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2.5">
            <img 
              src="https://upload.wikimedia.org/wikipedia/commons/6/69/IMDB_Logo_2016.svg" 
              alt="IMDb Logo" 
              className="h-5 rounded-sm" 
              referrerPolicy="no-referrer"
            />
            <span className="font-sans font-black text-zinc-800 tracking-wider uppercase">
              IMDb Recommendation System
            </span>
          </div>
          
          <div className="flex gap-4 tracking-wider text-zinc-600 font-semibold font-mono">
            <span>TF-IDF Content Matching</span>
            <span>•</span>
            <span>Cosine Similarity</span>
            <span>•</span>
            <span>Gemini 3.5 AI</span>
          </div>

          <div className="text-zinc-500">
            &copy; 2026 IMDb Recommendation System. All Rights Reserved.
          </div>
        </div>
      </footer>

      {/* Auth register/login floating Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Large visual spec Detail sheets overlay */}
      {selectedMovie && (
        <MovieDetailsModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onMovieClick={handleMovieOpenDetails}
          onFavoriteToggle={handleFavoriteToggle}
          onWatchlistToggle={handleWatchlistToggle}
          isFavorite={favorites.some((f) => f.movie_id === selectedMovie.movie_id)}
          isInWatchlist={watchlist.some((w) => w.movie_id === selectedMovie.movie_id)}
        />
      )}

    </div>
  );
}
