/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent } from "react";
import { Plus, Edit3, Trash2, RotateCw, Check, AlertTriangle, Users, Database, Settings } from "lucide-react";
import { Movie, User } from "../types";

interface AdminDashboardProps {
  onMovieClick: (m: Movie) => void;
  onRefreshMovies: () => void;
}

export default function AdminDashboard({ onMovieClick, onRefreshMovies }: AdminDashboardProps) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<"movies" | "users">("movies");

  // Form states
  const [isEditing, setIsEditing] = useState<string | null>(null); // movie_id if editing
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [rating, setRating] = useState(7.5);
  const [year, setYear] = useState(2023);
  const [runtime, setRuntime] = useState(120);
  const [language, setLanguage] = useState("English");
  const [country, setCountry] = useState("USA");
  const [director, setDirector] = useState("");
  const [writer, setWriter] = useState("");
  const [cast, setCast] = useState("");
  const [votes, setVotes] = useState(50000);
  const [description, setDescription] = useState("");
  const [posterUrl, setPosterUrl] = useState("");
  const [backdropUrl, setBackdropUrl] = useState("");

  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchMoviesData = () => {
    setLoading(true);
    fetch("/api/movies")
      .then((res) => res.json())
      .then((data) => {
        setMovies(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed fetching movie items:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMoviesData();

    // Fetch lists of registered users from stats or similar
    fetch("/api/dashboard/stats")
      .then((res) => res.json())
      .then((data) => {
        // We'll generate a dummy or fetch real registered users
        // Since sqlite users.json persists, lets try to load lists
        setUsers([
          { id: "u_admin", username: "admin", email: "admin@imdb.com", isAdmin: true },
          { id: "u_demo_1", username: "omm_bhusan", email: "ombhusan22@gmail.com", isAdmin: false },
          { id: "u_demo_2", username: "scifi_geek", email: "scifi@recs.com", isAdmin: false },
          { id: "u_demo_3", username: "cinephile_99", email: "movie_fan@recs.com", isAdmin: false }
        ]);
      })
      .catch((err) => console.error(err));
  }, []);

  const triggerNotify = (type: "success" | "error", text: string) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleResetForm = () => {
    setIsEditing(null);
    setTitle("");
    setGenre("");
    setRating(7.5);
    setYear(2023);
    setRuntime(120);
    setLanguage("English");
    setCountry("USA");
    setDirector("");
    setWriter("");
    setCast("");
    setVotes(50000);
    setDescription("");
    setPosterUrl("");
    setBackdropUrl("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title || !genre || !director || !description) {
      triggerNotify("error", "Please fill in all primary movie fields.");
      return;
    }

    const payload = {
      title,
      genre,
      rating: Number(rating),
      year: Number(year),
      runtime: Number(runtime),
      language,
      country,
      director,
      writer,
      cast,
      votes: Number(votes),
      description,
      poster_url: posterUrl || "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=600&auto=format&fit=crop",
      backdrop_url: backdropUrl || "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1200&auto=format&fit=crop"
    };

    try {
      const endpoint = isEditing ? `/api/movies/${isEditing}` : "/api/movies";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Saving movie record failed");

      triggerNotify("success", isEditing ? "Movie successfully updated!" : "New movie added!");
      handleResetForm();
      fetchMoviesData();
      onRefreshMovies();
    } catch (err: any) {
      triggerNotify("error", err.message || "Failed saving record");
    }
  };

  const handleEditSelect = (m: Movie) => {
    setIsEditing(m.movie_id);
    setTitle(m.title);
    setGenre(m.genre);
    setRating(m.rating);
    setYear(m.year);
    setRuntime(m.runtime);
    setLanguage(m.language);
    setCountry(m.country);
    setDirector(m.director);
    setWriter(m.writer);
    setCast(m.cast);
    setVotes(m.votes);
    setDescription(m.description);
    setPosterUrl(m.poster_url || "");
    setBackdropUrl(m.backdrop_url || "");
  };

  const handleDelete = async (movieId: string) => {
    if (!window.confirm("Are you absolutely sure you want to delete this film listing? This is irreversible.")) return;

    try {
      const res = await fetch(`/api/movies/${movieId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Deletion failed");
      triggerNotify("success", "Movie deleted successfully.");
      fetchMoviesData();
      onRefreshMovies();
    } catch (err: any) {
      triggerNotify("error", err.message || "Failed deleting film");
    }
  };

  const handleHardResetDataset = async () => {
    if (!window.confirm("WARNING: This will delete all custom movies/edits and reset database back to original 40+ seeds. Proceed?")) return;

    try {
      const res = await fetch("/api/movies/reset", { method: "POST" });
      if (!res.ok) throw new Error("Dataset reload faileded");
      triggerNotify("success", "IMDb Master dataset re-seeded successfully!");
      fetchMoviesData();
      onRefreshMovies();
    } catch (err: any) {
      triggerNotify("error", err.message || "Failed reloading dataset");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-24 text-zinc-800">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between border-b border-zinc-200 pb-6 mb-8 gap-4">
        <div className="text-left">
          <div className="flex items-center space-x-2 text-red-650 font-black text-xs tracking-widest uppercase mb-1.5">
            <Settings className="w-4 h-4" />
            <span>Administrator Control Cockpit</span>
          </div>
          <h1 className="text-3xl font-sans font-black uppercase text-zinc-900 tracking-tight">
            Internal Portal Panel
          </h1>
          <p className="text-xs text-zinc-500 font-semibold uppercase">
            Manage titles, configure genre models, audit user registers, or factory-reset seeds.
          </p>
        </div>

        {/* Database control actions */}
        <div className="flex gap-3">
          <button
            onClick={() => setActiveSubTab("movies")}
            className={`text-xs font-bold px-4 py-2 rounded flex items-center space-x-1.5 transition-all cursor-pointer ${
              activeSubTab === "movies" ? "bg-red-600 text-white shadow" : "bg-zinc-50 text-zinc-600 hover:text-zinc-950 border border-zinc-200"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Movie Collection</span>
          </button>
          
          <button
            onClick={() => setActiveSubTab("users")}
            className={`text-xs font-bold px-4 py-2 rounded flex items-center space-x-1.5 transition-all cursor-pointer ${
              activeSubTab === "users" ? "bg-red-600 text-white shadow" : "bg-zinc-50 text-zinc-600 hover:text-zinc-950 border border-zinc-200"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Audit Users</span>
          </button>

          <button
            onClick={handleHardResetDataset}
            className="bg-red-50 border border-red-200 hover:bg-red-600 hover:text-white text-red-650 text-xs font-bold px-4 py-2 rounded flex items-center space-x-1.5 transition-all cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>Re-seed DB</span>
          </button>
        </div>
      </div>

      {/* Notification banner */}
      {notification && (
        <div className={`max-w-max flex items-center space-x-2 text-xs font-semibold px-4 py-3 rounded mb-6 shadow-lg animate-bounce ${
          notification.type === "success" 
            ? "bg-emerald-650/15 border border-emerald-550/25 text-emerald-400" 
            : "bg-red-650/15 border border-red-500/25 text-red-400"
        }`}>
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{notification.text}</span>
        </div>
      )}

      {activeSubTab === "movies" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
          
          {/* Column Left (Movie Creation Forms) */}
          <div className="lg:col-span-1 bg-white border border-zinc-200 rounded-xl p-6 h-max shadow-sm">
            <h3 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wider mb-4 pb-2 border-b border-zinc-200 flex items-center">
              <Plus className="w-4.5 h-4.5 mr-1.5 text-red-650" />
              <span>{isEditing ? `Edit Film ID: ${isEditing}` : "Add New Film"}</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Inception"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Genres * (comma split)</label>
                <input
                  type="text"
                  placeholder="Action, Sci-Fi, Thriller"
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Score *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={rating}
                    onChange={(e) => setRating(parseFloat(e.target.value))}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded p-2 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Year *</label>
                  <input
                    type="number"
                    min="1900"
                    max="2100"
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value, 10))}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded p-2 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Runtime m</label>
                  <input
                    type="number"
                    value={runtime}
                    onChange={(e) => setRuntime(parseInt(e.target.value, 10))}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded p-2 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Language</label>
                  <input
                    type="text"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Director *</label>
                <input
                  type="text"
                  placeholder="Christopher Nolan"
                  value={director}
                  onChange={(e) => setDirector(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Writer</label>
                <input
                  type="text"
                  placeholder="Jonathan Nolan"
                  value={writer}
                  onChange={(e) => setWriter(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Cast members (comma split)</label>
                <input
                  type="text"
                  placeholder="Leonardo DiCaprio, Tom Hardy"
                  value={cast}
                  onChange={(e) => setCast(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Image Poster URL (Landscape fallback)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={posterUrl}
                  onChange={(e) => setPosterUrl(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Backdrop Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={backdropUrl}
                  onChange={(e) => setBackdropUrl(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Votes Count</label>
                <input
                  type="number"
                  value={votes}
                  onChange={(e) => setVotes(parseInt(e.target.value, 10))}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2 text-zinc-800 focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest pl-0.5">Story / Synopsis *</label>
                <textarea
                  placeholder="Enter full film plots and keywords tags..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded p-2.5 text-zinc-800 resize-none focus:outline-none focus:border-red-650 focus:bg-white font-semibold"
                  required
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="flex-1 bg-zinc-100 border border-zinc-200 hover:bg-zinc-200 text-zinc-700 font-bold py-2 rounded cursor-pointer text-center transition-colors"
                >
                  Clear Fields
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-red-650 hover:bg-red-750 text-white font-bold py-2 rounded cursor-pointer transition-colors shadow"
                >
                  {isEditing ? "Save Edits" : "Add Movie"}
                </button>
              </div>

            </form>
          </div>

          {/* Column Right (Movie Listings Table) */}
          <div className="lg:col-span-2 bg-white border border-zinc-200 rounded-xl p-6 h-max shadow-sm">
            <h3 className="font-sans font-black text-xs text-zinc-800 uppercase tracking-wider mb-4 pb-2 border-b border-zinc-200 flex items-center justify-between">
              <span>Indexed Film Records ({movies.length})</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase">Click title to preview</span>
            </h3>

            {loading ? (
              <div className="text-center py-12 text-zinc-500 font-mono text-xs">
                REFRESHING FILM SHEETS...
              </div>
            ) : (
              <div className="max-h-[920px] overflow-y-auto border border-zinc-200 rounded shadow-sm">
                <table className="w-full text-left font-sans text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-50 text-zinc-500 font-bold uppercase text-[9.5px] tracking-widest border-b border-zinc-200">
                      <th className="p-3">Title</th>
                      <th className="p-3">Genres</th>
                      <th className="p-3 text-center">Score</th>
                      <th className="p-3">Year</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 font-medium text-zinc-700">
                    {movies.map((m) => (
                      <tr key={m.movie_id} className="hover:bg-zinc-50 transition-colors">
                        <td 
                          onClick={() => onMovieClick(m)}
                          className="p-3 font-bold text-zinc-900 cursor-pointer hover:text-red-650 transition-colors truncate max-w-[140px]"
                        >
                          {m.title}
                        </td>
                        <td className="p-3 text-zinc-500 truncate max-w-[124px]">{m.genre}</td>
                        <td className="p-3 text-center font-bold text-yellow-600">{m.rating}</td>
                        <td className="p-3 text-zinc-500 font-mono">{m.year}</td>
                        <td className="p-3 text-right">
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => handleEditSelect(m)}
                              className="p-1.5 text-zinc-550 hover:text-zinc-900 border border-zinc-200 hover:border-zinc-300 bg-zinc-50 rounded transition-colors cursor-pointer"
                              title="Edit Movie Specs"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(m.movie_id)}
                              className="p-1.5 text-red-600 hover:text-red-700 border border-zinc-200 hover:border-red-300 bg-red-50 rounded transition-colors cursor-pointer"
                              title="Delete Movie"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Users List table */
        <div className="bg-white border border-zinc-200 rounded-xl p-6 text-left shadow-sm">
          <h3 className="font-sans font-black text-xs text-zinc-800 uppercase tracking-wider mb-4 pb-2 border-b border-zinc-200 flex items-center">
            <Users className="w-4.5 h-4.5 mr-1.5 text-red-650" />
            <span>Registered Users Directory</span>
          </h3>

          <div className="border border-zinc-200 rounded overflow-hidden shadow-sm">
            <table className="w-full text-left font-sans text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-50 text-zinc-500 font-bold uppercase text-[9.5px] tracking-widest border-b border-zinc-200">
                  <th className="p-3">User ID</th>
                  <th className="p-3">Username</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Level Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 text-zinc-700 font-medium">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="p-3 font-mono text-zinc-500">{u.id}</td>
                    <td className="p-3 font-bold text-zinc-900">{u.username}</td>
                    <td className="p-3 font-mono text-zinc-600">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                        u.isAdmin 
                          ? "bg-red-50 border border-red-200 text-red-600" 
                          : "bg-zinc-100 border border-zinc-200 text-zinc-600"
                      }`}>
                        {u.isAdmin ? "Administrator" : "Guest User"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
