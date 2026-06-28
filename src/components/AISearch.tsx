/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, ArrowRight, CornerDownLeft, ShieldAlert, BadgeInfo, Check, RefreshCw } from "lucide-react";
import { SearchFilters } from "../types.ts";

interface AISearchProps {
  onFiltersParsed: (filters: SearchFilters, nlQuery: string) => void;
}

export default function AISearch({ onFiltersParsed }: AISearchProps) {
  const [nlQuery, setNlQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [parsedFilters, setParsedFilters] = useState<SearchFilters | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sampleQueries = [
    { text: "Show action movies above rating 8", label: "Action & High rating" },
    { text: "Recommend comedy movies from 2020", label: "Recent Comedies" },
    { text: "Best thriller movies in English", label: "Premium Thrillers" },
    { text: "Highly voted Japanese animations", label: "Epic Animations" }
  ];

  const handleAISearch = async (queryText: string) => {
    if (!queryText.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    setParsedFilters(null);

    try {
      const response = await fetch("/api/search/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed translating your AI search prompt");
      }

      setLoading(false);
      setParsedFilters(data.filters);
      // Trigger callback in parent to apply these filter elements
      onFiltersParsed(data.filters, queryText);
    } catch (err: any) {
      setLoading(false);
      setErrorMsg(err.message || "Something went wrong.");
    }
  };

  const clearQueryState = () => {
    setNlQuery("");
    setParsedFilters(null);
  };

  return (
    <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-6 md:p-8 shadow" id="ai-search-component">
      
      {/* Search Header Info */}
      <div className="flex items-center space-x-3 text-left mb-6">
        <div className="bg-[#F5C518]/15 border border-[#F5C518]/20 p-2.5 rounded-xl text-[#F5C518]">
          <Sparkles className="w-5 h-5 fill-[#F5C518]/10" />
        </div>
        <div>
          <h2 className="font-sans font-black text-xs text-zinc-900 uppercase tracking-wider flex items-center gap-2">
            AI Intelligent Natural Language Search
            <span className="bg-[#F5C518] text-black font-mono font-bold text-[8.5px] uppercase tracking-normal px-1.5 py-0.5 rounded leading-none">
              Gemini 3.5 Active
            </span>
          </h2>
          <p className="text-[11.5px] text-zinc-600 font-semibold leading-relaxed">
            Type anything. Our AI automatically extracts genre preferences, minimum scores, language criteria, and year parameters.
          </p>
        </div>
      </div>

      {/* Input Form area */}
      <div className="space-y-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAISearch(nlQuery);
          }}
          className="relative max-w-4xl mx-auto flex items-center bg-white border border-zinc-300 focus-within:border-red-650 hover:border-zinc-400 transition-colors rounded-xl pl-4 pr-2 py-2 shadow-sm"
        >
          <Sparkles className="w-4 h-4 text-zinc-400 mr-2.5" />
          <input
            type="text"
            placeholder="e.g., Suggest high rated action/sci-fi films in English after 2010..."
            value={nlQuery}
            onChange={(e) => setNlQuery(e.target.value)}
            className="flex-1 bg-transparent border-none text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-0 py-1.5"
            disabled={loading}
          />
          
          <button
            type="submit"
            disabled={loading || !nlQuery.trim()}
            className="bg-[#F5C518] hover:bg-[#E2B30F] disabled:bg-zinc-800 disabled:text-zinc-500 text-black text-xs font-bold px-4 py-2 rounded-lg transition-all duration-200 active:scale-95 cursor-pointer flex items-center space-x-1"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Analyze</span>
                <CornerDownLeft className="w-3.5 h-3.5 opacity-60" />
              </>
            )}
          </button>
        </form>

        {/* Demo shortcuts */}
        <div className="flex flex-wrap items-center gap-1.5 mt-2 max-w-4xl mx-auto">
          <span className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mr-1">Examples:</span>
          {sampleQueries.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setNlQuery(item.text);
                handleAISearch(item.text);
              }}
              className="bg-white hover:bg-zinc-100 border border-zinc-200 text-zinc-600 hover:text-zinc-950 px-2.5 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer shadow-sm"
            >
              "{item.label}"
            </button>
          ))}
        </div>

        {/* Status Responses */}
        {errorMsg && (
          <div className="max-w-4xl mx-auto flex items-center space-x-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-xs font-semibold text-left">
            <ShieldAlert className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Active Filters Display */}
        {parsedFilters && (
          <div className="max-w-4xl mx-auto bg-white rounded-xl p-4 border border-zinc-200 text-left animate-in fade-in duration-200" id="ai-parsed-filters shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-150 pb-2 mb-3">
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center">
                <Check className="w-3.5 h-3.5 mr-1 stroke-[3]" /> AI Extracted Filters Applied
              </span>
              <button
                onClick={clearQueryState}
                className="text-zinc-400 hover:text-zinc-650 font-mono text-[10px] uppercase flex items-center space-x-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 text-xs">
              {parsedFilters.genre && (
                <span className="bg-red-50 border border-red-100 text-red-600 rounded-md px-2.5 py-1">
                  Genre: <strong className="text-zinc-850">{parsedFilters.genre}</strong>
                </span>
              )}
              {parsedFilters.ratingMin !== undefined && (
                <span className="bg-red-50 border border-red-100 text-red-600 rounded-md px-2.5 py-1">
                  Min Rating: <strong className="text-zinc-850">★ {parsedFilters.ratingMin}</strong>
                </span>
              )}
              {parsedFilters.yearMin !== undefined && (
                <span className="bg-red-50 border border-red-100 text-red-600 rounded-md px-2.5 py-1">
                  Year Range: <strong className="text-zinc-850">{parsedFilters.yearMin} {parsedFilters.yearMax ? `- ${parsedFilters.yearMax}` : "+"}</strong>
                </span>
              )}
              {parsedFilters.language && (
                <span className="bg-red-50 border border-red-100 text-red-600 rounded-md px-2.5 py-1">
                  Language: <strong className="text-zinc-850">{parsedFilters.language}</strong>
                </span>
              )}
              {parsedFilters.query && (
                <span className="bg-red-50 border border-red-100 text-red-600 rounded-md px-2.5 py-1">
                  Keywords: <strong className="text-zinc-850">"{parsedFilters.query}"</strong>
                </span>
              )}
              {parsedFilters.sortBy && (
                <span className="bg-red-50 border border-red-100 text-red-600 rounded-md px-2.5 py-1">
                  Sort: <strong className="text-zinc-850">by {parsedFilters.sortBy}</strong>
                </span>
              )}
              {!parsedFilters.genre && !parsedFilters.ratingMin && !parsedFilters.yearMin && !parsedFilters.language && !parsedFilters.query && (
                <span className="text-stone-500 italic">No specific constraints identified. General match applied.</span>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
