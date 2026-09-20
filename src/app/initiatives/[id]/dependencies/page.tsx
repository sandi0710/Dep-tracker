"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Dependency, DependencyStatus, RiskLevel, PriorityLevel } from "@/lib/types";
import {
  StatusBadge,
  RiskBadge,
  PriorityBadge,
  ConfidenceBadge,
} from "@/components/ui/badge";
import {
  ListTodo,
  AlertTriangle,
  Search,
  Filter,
  ArrowRight,
  Clock,
  UserCheck,
  Calendar,
  Layers,
  ArrowLeft,
} from "lucide-react";

export default function DependencyTrackerPage() {
  const params = useParams();
  const id = params.id as string;

  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [initiative, setInitiative] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [riskFilter, setRiskFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [initRes, depRes] = await Promise.all([
          fetch(`/api/initiatives/${id}`),
          fetch(`/api/dependencies?initiative_id=${id}`),
        ]);
        if (initRes.ok) {
          const d = await initRes.json();
          setInitiative(d.initiative);
        }
        if (depRes.ok) {
          const d = await depRes.json();
          setDependencies(d);
        }
      } catch (e) {
        console.error("Failed to load tracker", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const filtered = dependencies.filter((dep) => {
    const matchSearch =
      dep.team_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dep.dependency_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dep.owner_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = statusFilter === "all" ? true : dep.status === statusFilter;
    const matchRisk = riskFilter === "all" ? true : dep.risk === riskFilter;
    const matchPriority = priorityFilter === "all" ? true : dep.priority === priorityFilter;

    return matchSearch && matchStatus && matchRisk && matchPriority;
  });

  return (
    <div className="space-y-6">
      {/* Top Nav Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href={`/initiatives/${id}/dashboard`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Initiative Dashboard</span>
        </Link>
        <Link
          href={`/initiatives/${id}/recommendations`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          <span>View Proposed Recommendations</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Tracker Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <ListTodo className="w-4 h-4" />
              Active Work Items
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Dependency Tracker: {initiative?.name || "Initiative"}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Confirmed delivery dependencies. Track statuses, owners, aging, and blocker risks in real time.
            </p>
          </div>

          <div className="text-right">
            <span className="text-2xl font-black text-slate-900">
              {dependencies.length}
            </span>
            <span className="text-xs text-slate-500 block">
              Confirmed Dependencies
            </span>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search team, work type, or owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-1.5 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Waiting on Team">Waiting on Team</option>
            <option value="Blocked">Blocked</option>
            <option value="Completed">Completed</option>
            <option value="At Risk">At Risk</option>
          </select>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="py-1.5 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700"
          >
            <option value="all">All Risks</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="py-1.5 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-700"
          >
            <option value="all">All Priorities</option>
            <option value="Critical">P0 - Critical</option>
            <option value="High">P1 - High</option>
            <option value="Medium">P2 - Medium</option>
            <option value="Low">P3 - Low</option>
          </select>
        </div>
      </div>

      {/* Tracker Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Team</th>
                <th className="py-3 px-4">Dependency Type</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Risk</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Target Date</th>
                <th className="py-3 px-4">Aging</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-12 text-slate-400">
                    No confirmed dependencies found matching your filters.
                  </td>
                </tr>
              ) : (
                filtered.map((dep) => {
                  const isBlocked = dep.status === "Blocked";

                  return (
                    <tr
                      key={dep.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isBlocked ? "bg-rose-50/20" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        <Link
                          href={`/initiatives/${id}/dependencies/${dep.id}`}
                          className="hover:text-blue-600 block"
                        >
                          {dep.team_name}
                        </Link>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {dep.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {dep.dependency_type}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] ${
                            dep.owner_name === "Unassigned"
                              ? "text-slate-400 italic"
                              : "text-slate-800 font-medium"
                          }`}
                        >
                          <UserCheck className="w-3 h-3 text-slate-400" />
                          {dep.owner_name}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={dep.status} />
                        {isBlocked && dep.blocked_reason && (
                          <span className="block text-[10px] text-rose-600 font-semibold truncate max-w-[140px] mt-0.5" title={dep.blocked_reason}>
                            {dep.blocked_reason}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <RiskBadge risk={dep.risk} />
                      </td>
                      <td className="py-3.5 px-4">
                        <PriorityBadge priority={dep.priority} />
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>
                            {dep.target_date
                              ? new Date(dep.target_date).toLocaleDateString()
                              : "TBD"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{dep.aging_days}d</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          href={`/initiatives/${id}/dependencies/${dep.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <span>Manage</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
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
