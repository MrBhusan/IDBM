/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { BarChart2, Star, Percent, Calendar, Film, Trophy, Languages, Clock, Award, Flame, TrendingUp, BookOpen } from "lucide-react";
import { DashboardStats, Movie } from "../types.ts";
import MoviePoster from "./MoviePoster.tsx";

interface AnalyticsDashboardProps {
  onMovieClick: (m: Movie) => void;
}

export default function AnalyticsDashboard({ onMovieClick }: AnalyticsDashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "genres" | "ratings" | "years">("overview");

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((res) => {
        if (!res.ok) throw new Error("Stats fetch failed");
        return res.json();
      })
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed loading dashboard metrics:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 space-y-4">
        <div className="w-12 h-12 border-4 border-red-650 border-t-transparent rounded-full animate-spin" />
        <p className="font-mono text-stone-400 text-xs tracking-widest uppercase">LOADING ANALYTICS ENGINE...</p>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-stone-500 font-mono text-sm">
        Failed to construct visual analytics
      </div>
    );
  }

  // Find max counts to calculate percentages for bars
  const maxGenreCount = Math.max(...(Object.values(stats.genreDistribution) as number[]));
  const maxRatingCount = Math.max(...stats.ratingDistribution.map((r) => r.count));
  const maxYearCount = Math.max(...stats.moviesPerYear.map((y) => y.count));

  // Sort genres by count
  const sortedGenres = Object.entries(stats.genreDistribution)
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 8);

  // Total voted pools
  const totalLibraryCount = stats.moviesPerYear.reduce((acc, y) => acc + y.count, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-24 text-zinc-800">
      
      {/* Header Summary */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between border-b border-zinc-200 pb-6 mb-8 gap-4">
        <div className="text-left">
          <div className="flex items-center space-x-2 text-red-650 font-black text-xs tracking-widest uppercase mb-1.5">
            <BarChart2 className="w-4 h-4 text-red-650" />
            <span>IMDb Insight Metrics</span>
          </div>
          <h1 className="text-3xl font-sans font-black uppercase text-zinc-900 tracking-tight">
            IMDb Dataset Analytics
          </h1>
          <p className="text-xs text-zinc-500 font-semibold uppercase">
            Real-time visualization of database structures, rating densities, chronological release eras, and masterworks.
          </p>
        </div>

        {/* Database Metric badges */}
        <div className="flex gap-4 text-xs font-mono">
          <div className="bg-zinc-50 border border-zinc-200 rounded p-3 text-left shadow-sm">
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Total Movies</span>
            <span className="text-zinc-950 text-lg font-extrabold">{totalLibraryCount} indexed</span>
          </div>
          <div className="bg-zinc-50 border border-zinc-200 rounded p-3 text-left shadow-sm">
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">Vetted Genres</span>
            <span className="text-zinc-950 text-lg font-extrabold">{Object.keys(stats.genreDistribution).length} unique</span>
          </div>
        </div>
      </div>

      {/* Dynamic KPI Insights panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 text-left" id="dashboard-kpi-summary-cards">
        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center space-x-2 text-red-650 font-bold text-[10px] uppercase tracking-wider mb-1">
            <Star className="w-3.5 h-3.5 fill-red-650/10" />
            <span>Average Rating</span>
          </div>
          <p className="text-2xl font-black text-zinc-950">{stats.averageRating || "0.0"}</p>
          <p className="text-[10px] text-zinc-500 mt-1 font-semibold uppercase">IMDb global quality metric</p>
        </div>

        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center space-x-2 text-red-650 font-bold text-[10px] uppercase tracking-wider mb-1">
            <Clock className="w-3.5 h-3.5" />
            <span>Average Runtime</span>
          </div>
          <p className="text-2xl font-black text-zinc-950">{stats.averageRuntime || 0} min</p>
          <p className="text-[10px] text-zinc-500 mt-1 font-semibold uppercase">Feature presentation duration</p>
        </div>

        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center space-x-2 text-red-650 font-bold text-[10px] uppercase tracking-wider mb-1">
            <Award className="w-3.5 h-3.5" />
            <span>Most Active Director</span>
          </div>
          <p className="text-sm font-black text-zinc-950 truncate" title={stats.topDirector?.name}>
            {stats.topDirector?.name || "N/A"}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1 font-semibold uppercase">{stats.topDirector?.count || 0} films represented</p>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100/50 border border-red-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center space-x-2 text-red-700 font-bold text-[10px] uppercase tracking-wider mb-1">
            <Flame className="w-3.5 h-3.5 fill-red-700/15" />
            <span>Modern Releases (2016-2026)</span>
          </div>
          <p className="text-2xl font-black text-red-950">{stats.moviesInRequestedEra || 0}</p>
          <p className="text-[10px] text-red-650 mt-1 font-black uppercase">Recent masterpieces added</p>
        </div>
      </div>

      {/* Grid Dashboards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Genre Distribution Widget */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between shadow-sm" id="genre-distribution-widget">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Percent className="w-4.5 h-4.5 text-red-650" />
              <h2 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wide">
                Genre Distribution
              </h2>
            </div>
            
            <div className="space-y-4">
              {sortedGenres.map(([genre, count]) => {
                const countNum = count as number;
                const percent = Math.round((countNum / totalLibraryCount) * 100);
                const widthPercent = (countNum / maxGenreCount) * 100;
                return (
                  <div key={genre} className="space-y-1 text-left text-xs">
                    <div className="flex justify-between items-center text-zinc-600">
                      <span className="font-bold text-zinc-800">{genre}</span>
                      <span className="font-mono text-zinc-500">
                        {countNum} movies ({percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-100 h-2 rounded overflow-hidden border border-zinc-200">
                      <div
                        className="bg-red-600 h-full rounded transition-all duration-1000 ease-out"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className="border-t border-zinc-200 pt-4 mt-6 flex justify-between text-[11px] text-zinc-500">
            <span>Aggregated from entire dataset</span>
            <span className="font-mono font-bold">Top 8 shown</span>
          </div>
        </div>

        {/* Rating Distributions Chart */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between shadow-sm" id="ratings-distribution-widget">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Star className="w-4.5 h-4.5 text-red-650 fill-red-650/10" />
              <h2 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wide">
                Rating Distribution
              </h2>
            </div>

            {/* Architectural Bar Chart (SVG) */}
            <div className="flex items-end justify-around h-60 pt-8 border-b border-zinc-200 relative">
              
              {/* Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[8.5px] font-mono text-zinc-400 select-none pb-4">
                <div className="border-b border-zinc-150 w-full text-right pr-2">Max ({maxRatingCount})</div>
                <div className="border-b border-zinc-150 w-full" />
                <div className="border-b border-zinc-150 w-full" />
                <div className="w-full text-right pr-2">Min (0)</div>
              </div>

              {stats.ratingDistribution.map((item) => {
                const barHeight = maxRatingCount > 0 ? (item.count / maxRatingCount) * 80 : 0;
                return (
                  <div key={item.range} className="flex flex-col items-center group relative z-10 w-12">
                    
                    {/* Tooltip */}
                    <span className="absolute -top-10 scale-0 group-hover:scale-100 bg-zinc-800 text-white font-mono border border-zinc-700 rounded px-2 py-1 text-[10px] shadow-lg transition-all duration-150 z-20">
                      {item.count} films
                    </span>

                    {/* Bar */}
                    <div
                      style={{ height: `${barHeight}%` }}
                      className="w-8 bg-gradient-to-t from-red-600/10 to-red-600 border-t border-red-400 rounded-t shadow-sm hover:shadow-md transition-all duration-500 ease-out flex items-end justify-center pb-2 px-1 relative cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-white tracking-widest leading-none drop-shadow">
                        {item.count}
                      </span>
                    </div>

                    {/* Label */}
                    <span className="text-[10px] font-black text-zinc-500 mt-2 font-mono whitespace-nowrap">
                      {item.range}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 mt-6 flex justify-between text-[11px] text-zinc-500">
            <span>Ratings grouped by score intervals</span>
            <span className="font-mono text-red-650 font-bold">★ Balanced scoring</span>
          </div>
        </div>

        {/* Top Rated & Annual Releases line trend */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 flex flex-col justify-between shadow-sm" id="trends-widget">
          <div className="space-y-6">
            
            {/* Annual Distribution widget */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Calendar className="w-4.5 h-4.5 text-red-650" />
                <h2 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wide">
                  Releases Per Year (Decade Trend)
                </h2>
              </div>

              <div className="flex items-end justify-between h-20 pt-2 border-b border-zinc-200 pb-1">
                {stats.moviesPerYear.slice(-10).map((y) => {
                  const h = maxYearCount > 0 ? (y.count / maxYearCount) * 100 : 0;
                  return (
                    <div key={y.year} className="flex flex-col items-center group relative w-8">
                      <span className="absolute -top-8 scale-0 group-hover:scale-100 bg-zinc-800 text-white font-mono text-[9px] border border-zinc-700 rounded px-1.5 py-0.5 shadow-sm">
                        {y.count}
                      </span>
                      <div
                        style={{ height: `${h}%` }}
                        className="bg-zinc-150 border border-zinc-250 hover:border-red-600 w-2.5 rounded hover:h-full transition-all duration-300"
                      />
                      <span className="text-[8px] text-zinc-500 font-bold mt-1.5 rotate-45">{y.year}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Languages breakdown */}
            <div>
              <div className="flex items-center space-x-2 mb-3">
                <Languages className="w-4.5 h-4.5 text-red-650" />
                <h2 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wide">
                  Languages Distribution
                </h2>
              </div>
              <div className="flex flex-wrap gap-2 pt-1 font-mono text-[10.5px]">
                {Object.entries(stats.languageDistribution).map(([lang, count]) => (
                  <span
                    key={lang}
                    className="bg-zinc-50 border border-zinc-200 text-zinc-700 rounded px-2.5 py-1 flex items-center shadow-sm"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-red-650 mr-2 animate-pulse" />
                    <span>{lang}: <span className="text-zinc-900 font-bold">{count}</span></span>
                  </span>
                ))}
              </div>
            </div>

          </div>

          <div className="border-t border-zinc-200 pt-4 mt-6 flex justify-between text-[11px] text-zinc-500">
            <span>Decadal distribution tracker</span>
            <span className="font-mono font-bold">Chronology active</span>
          </div>
        </div>

      </div>

      {/* Additional Analytical Information Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        
        {/* Genre Average Quality Benchmarks */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm text-left" id="genre-quality-benchmark-widget">
          <div className="flex items-center space-x-2 border-b border-zinc-100 pb-3 mb-4">
            <TrendingUp className="w-4.5 h-4.5 text-red-650" />
            <h2 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wide">
              Genre Rating Quality Benchmark
            </h2>
          </div>
          
          <div className="space-y-3.5">
            {stats.genreAverageRatings?.map((item) => {
              // Map average rating from 0.0-10.0 to percentage of 10
              const percentage = (item.averageRating / 10) * 100;
              return (
                <div key={item.genre} className="space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-black text-zinc-800 uppercase tracking-tight">{item.genre}</span>
                    <span className="font-mono font-bold text-red-650">★ {item.averageRating} / 10.0</span>
                  </div>
                  <div className="w-full bg-zinc-100 h-1.5 rounded overflow-hidden">
                    <div 
                      className="bg-yellow-500 h-full rounded transition-all duration-1000" 
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Database Summary & Highlights */}
        <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-sm text-left flex flex-col justify-between" id="db-insights-highlights-widget">
          <div>
            <div className="flex items-center space-x-2 border-b border-zinc-100 pb-3 mb-4">
              <BookOpen className="w-4.5 h-4.5 text-red-650" />
              <h2 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wide">
                Database Insights & Highlights
              </h2>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-zinc-600">
              <div className="bg-zinc-50 border border-zinc-150 p-3 rounded-lg">
                <p className="font-bold text-zinc-900 mb-1">🌟 Masterwork Density Profiling</p>
                <p>
                  Our recommendation index computes high TF-IDF vector closeness on the movie descriptions. The average IMDb score across the curated collection is <strong className="text-zinc-850 font-bold">{stats.averageRating}</strong>, showcasing a heavily vetted database of world-class films.
                </p>
              </div>

              <div className="bg-zinc-50 border border-zinc-150 p-3 rounded-lg">
                <p className="font-bold text-zinc-900 mb-1">🎬 Modern Blockbusters (2016 - 2026)</p>
                <p>
                  You asked for fresh cinema! We registered <strong className="text-zinc-850 font-bold">{stats.moviesInRequestedEra}</strong> modern releases ranging from 2016 up to 2026. This includes masterpieces like <strong className="text-zinc-850 font-bold">Oppenheimer (2023)</strong> and <strong className="text-zinc-850 font-bold">Dune: Part Two (2024)</strong>.
                </p>
              </div>

              <div className="bg-zinc-50 border border-zinc-150 p-3 rounded-lg">
                <p className="font-bold text-zinc-900 mb-1">⚙️ Multi-lingual Representation</p>
                <p>
                  The database indexes films in <strong className="text-zinc-850 font-bold">{Object.keys(stats.languageDistribution).length}</strong> distinct language formats, ensuring global cinematic diversity.
                </p>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-zinc-400 font-mono mt-4 pt-3 border-t border-zinc-100">
            Analytics synced perfectly with recent movie registry edits.
          </div>
        </div>

      </div>

      {/* Top Ranked Titles Listing Banner */}
      <div className="mt-8 bg-white border border-zinc-200 rounded-xl p-6 shadow-sm" id="dashboard-analytics-top-list">
        <div className="flex items-center justify-between border-b border-zinc-200 pb-3 mb-6">
          <div className="flex items-center space-x-2 text-left">
            <Trophy className="w-5 h-5 text-yellow-600" />
            <span className="font-sans font-black text-xs text-zinc-900 uppercase tracking-widest">
              Highest Ranked Masterpieces
            </span>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono font-bold">Top Rated order</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {stats.topRated.map((m, index) => (
            <div
              key={m.movie_id}
              onClick={() => onMovieClick(m)}
              className="group flex flex-col bg-zinc-50 hover:bg-white hover:border-red-650/20 border border-zinc-200 rounded p-3 cursor-pointer transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <div className="relative">
                <MoviePoster
                  title={m.title}
                  year={m.year}
                  src={m.poster_url}
                  alt={m.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-40 object-cover object-top rounded bg-zinc-100 group-hover:opacity-85 transition-all duration-200"
                />
                <span className="absolute top-2 left-2 bg-red-600 text-white font-sans font-black text-xs w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow">
                  #{index + 1}
                </span>
              </div>
              
              <div className="mt-3 text-left min-w-0">
                <h4 className="text-[11.5px] font-black text-zinc-900 uppercase tracking-wide truncate group-hover:text-red-650 transition-colors">
                  {m.title}
                </h4>
                <p className="text-[10px] text-zinc-500 truncate mt-0.5">{m.genre}</p>
                <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono mt-2.5">
                  <span className="text-yellow-600 font-bold">★ {m.rating}</span>
                  <span>{m.year}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
