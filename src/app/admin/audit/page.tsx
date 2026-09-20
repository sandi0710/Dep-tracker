"use client";

import React, { useState, useEffect } from "react";
import { AuditEvent } from "@/lib/types";
import {
  History,
  Sparkles,
  UserCheck,
  Search,
  Filter,
  Layers,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function AuditHistoryPage() {
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [aiFilter, setAiFilter] = useState<string>("all");
  const [actorSearch, setActorSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    try {
      const params = new URLSearchParams();
      if (aiFilter === "ai") params.set("is_ai", "true");
      if (aiFilter === "human") params.set("is_ai", "false");
      if (actorSearch) params.set("actor_name", actorSearch);

      const res = await fetch(`/api/audit?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (e) {
      console.error("Failed to load audit events", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [aiFilter, actorSearch]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <History className="w-4 h-4" />
              Complete Enterprise Audit Log
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Audit History & Decision Trace
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Immutable record of all human approvals, AI-generated proposals, owner updates, and governance transitions. Clearly separates AI propositions from human decisions.
            </p>
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-2 text-xs">
            <select
              value={aiFilter}
              onChange={(e) => setAiFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium"
            >
              <option value="all">All Actors (AI & Human)</option>
              <option value="human">👤 Human Decisions Only</option>
              <option value="ai">🤖 AI Proposals & Scans Only</option>
            </select>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mt-4 pt-4 border-t border-slate-100 relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-6" />
          <input
            type="text"
            placeholder="Search by actor name (e.g., Sarah Jenkins, Alex Rivera, AI)..."
            value={actorSearch}
            onChange={(e) => setActorSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Actor / Entity</th>
                <th className="py-3 px-4">Origin Type</th>
                <th className="py-3 px-4">Event Summary</th>
                <th className="py-3 px-4">Event Key</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    No audit records matching your filter criteria.
                  </td>
                </tr>
              ) : (
                events.map((e) => {
                  const isExpanded = expandedId === e.id;

                  return (
                    <React.Fragment key={e.id}>
                      <tr
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isExpanded ? "bg-slate-50/50" : ""
                        }`}
                      >
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {e.actor_name}
                          <span className="block text-[10px] text-slate-400 font-normal capitalize">
                            {e.actor_role.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {e.is_ai ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                              <Sparkles className="w-3 h-3 text-sky-500" />
                              AI Action / Proposal
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <UserCheck className="w-3 h-3 text-emerald-600" />
                              Human Decision
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 font-medium max-w-sm">
                          {e.action_summary}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[10px] text-slate-500">
                          {e.event_type}
                        </td>
                        <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                          {new Date(e.created_at).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => toggleExpand(e.id)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-slate-100 text-slate-600 font-semibold text-[11px]"
                          >
                            <span>Payload</span>
                            {isExpanded ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        </td>
                      </tr>

                      {/* Expandable JSON payload */}
                      {isExpanded && (
                        <tr className="bg-slate-900 text-slate-200">
                          <td colSpan={6} className="p-4 font-mono text-[11px]">
                            <div className="text-slate-400 text-[10px] uppercase font-bold mb-1">
                              Payload Details:
                            </div>
                            <pre className="overflow-x-auto p-2 bg-slate-950 rounded border border-slate-800">
                              {JSON.stringify(
                                {
                                  eventId: e.id,
                                  initiativeId: e.initiative_id,
                                  dependencyId: e.dependency_id,
                                  actor: e.actor_name,
                                  role: e.actor_role,
                                  is_ai: e.is_ai,
                                  diff_details: e.diff_details,
                                },
                                null,
                                2
                              )}
                            </pre>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
