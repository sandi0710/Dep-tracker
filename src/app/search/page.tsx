"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { SearchResultItem } from "@/lib/services/search-service";
import {
  Search,
  Filter,
  Layers,
  FolderGit2,
  BookOpen,
  Scale,
  ListTodo,
  ArrowRight,
  Shield,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [selectedLob, setSelectedLob] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedRisk, setSelectedRisk] = useState("");
  const [selectedConfidence, setSelectedConfidence] = useState("");
  const [blockedOnly, setBlockedOnly] = useState(false);
  const [atRiskOnly, setAtRiskOnly] = useState(false);

  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [facets, setFacets] = useState<any>({ lobs: [], statuses: [], risks: [], teams: [] });
  const [loading, setLoading] = useState(false);

  const executeSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (selectedLob) params.set("lob", selectedLob);
      if (selectedStatus) params.set("status", selectedStatus);
      if (selectedRisk) params.set("risk", selectedRisk);
      if (selectedConfidence) params.set("confidence", selectedConfidence);
      if (blockedOnly) params.set("is_blocked", "true");
      if (atRiskOnly) params.set("is_at_risk", "true");

      const res = await fetch(`/api/search?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results);
        setFacets(data.facets);
      }
    } catch (e) {
      console.error("Search failed", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeSearch();
  }, [selectedLob, selectedStatus, selectedRisk, selectedConfidence, blockedOnly, atRiskOnly]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch();
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case "initiative":
        return <FolderGit2 className="w-4 h-4 text-blue-600" />;
      case "dependency":
        return <ListTodo className="w-4 h-4 text-emerald-600" />;
      case "team":
        return <BookOpen className="w-4 h-4 text-purple-600" />;
      case "rule":
        return <Shield className="w-4 h-4 text-amber-600" />;
      case "governance_pattern":
        return <Scale className="w-4 h-4 text-rose-600" />;
      default:
        return <Layers className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
          <Search className="w-4 h-4" />
          Enterprise Structured Search
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Global Enterprise Search
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Search across initiatives, confirmed dependencies, enterprise teams, governed rules, and historical patterns with multi-faceted filtering.
        </p>

        {/* Search Bar Input */}
        <form onSubmit={handleFormSubmit} className="mt-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search by keyword, team, architecture component, or rule condition..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-blue-600 focus:outline-none shadow-2xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  executeSearch();
                }}
                className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
          >
            Search
          </button>
        </form>

        {/* Dynamic Facet Filters */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5 text-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
            <Filter className="w-3 h-3" /> Filters:
          </span>

          <select
            value={selectedLob}
            onChange={(e) => setSelectedLob(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
          >
            <option value="">All LOBs</option>
            {facets.lobs?.map((lob: string) => (
              <option key={lob} value={lob}>
                {lob}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Waiting on Team">Waiting on Team</option>
            <option value="Blocked">Blocked</option>
            <option value="Completed">Completed</option>
            <option value="At Risk">At Risk</option>
          </select>

          <select
            value={selectedRisk}
            onChange={(e) => setSelectedRisk(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
          >
            <option value="">All Risks</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <label className="flex items-center gap-1.5 cursor-pointer ml-2 text-slate-700">
            <input
              type="checkbox"
              checked={blockedOnly}
              onChange={(e) => setBlockedOnly(e.target.checked)}
              className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
            />
            <span>Blocked Only</span>
          </label>

          <label className="flex items-center gap-1.5 cursor-pointer ml-2 text-slate-700">
            <input
              type="checkbox"
              checked={atRiskOnly}
              onChange={(e) => setAtRiskOnly(e.target.checked)}
              className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
            />
            <span>At Risk Only</span>
          </label>
        </div>
      </div>

      {/* Results List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-700">
            Found {results.length} results
          </span>
        </div>

        {results.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            No matching enterprise records found. Try adjusting your query or filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {results.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50/70 rounded-lg px-2 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-100 mt-0.5">
                    {getResultIcon(item.type)}
                  </div>
                  <div>
                    <Link
                      href={item.href}
                      className="font-bold text-xs text-slate-900 hover:text-blue-600 block"
                    >
                      {item.title}
                    </Link>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      {item.subtitle}
                    </span>
                    {item.snippet && (
                      <p className="text-xs text-slate-600 mt-1 max-w-2xl line-clamp-2">
                        {item.snippet}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.badge && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {item.badge}
                    </span>
                  )}
                  <Link
                    href={item.href}
                    className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
