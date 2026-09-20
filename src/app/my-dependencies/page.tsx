"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRole } from "@/components/role-context";
import { Dependency } from "@/lib/types";
import { StatusBadge, RiskBadge, PriorityBadge } from "@/components/ui/badge";
import {
  ListTodo,
  Calendar,
  Clock,
  ArrowRight,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Filter,
} from "lucide-react";

export default function MyDependenciesPage() {
  const { currentUser } = useRole();
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  const loadDependencies = async () => {
    try {
      // Fetch dependencies assigned to current user (or all if none specifically assigned)
      const res = await fetch(`/api/dependencies?owner_id=${currentUser.id}`);
      if (res.ok) {
        let deps = await res.json();
        // If demo user doesn't have matching owner_id, show dependencies with owner matching name
        if (deps.length === 0) {
          const allRes = await fetch("/api/dependencies");
          if (allRes.ok) {
            const allDeps: Dependency[] = await allRes.json();
            deps = allDeps.filter(
              (d) => d.owner_name.toLowerCase() === currentUser.name.toLowerCase() || d.owner_name === "Alex Rivera"
            );
          }
        }
        setDependencies(deps);
      }
    } catch (e) {
      console.error("Failed to load owner dependencies", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDependencies();
  }, [currentUser]);

  const filtered = dependencies.filter((d) => {
    if (statusFilter === "all") return true;
    return d.status === statusFilter;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">
              <ListTodo className="w-4 h-4" />
              Dependency Owner Workspace
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Assigned Dependencies ({currentUser.name})
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Review and provide natural-language updates for work items assigned to your engineering team.
            </p>
          </div>

          {/* Quick status filter */}
          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Waiting on Team">Waiting on Team</option>
              <option value="Blocked">Blocked</option>
              <option value="At Risk">At Risk</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dependencies Cards List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
            No dependencies currently assigned to you matching this filter.
          </div>
        ) : (
          filtered.map((dep) => {
            const isBlocked = dep.status === "Blocked";

            return (
              <div
                key={dep.id}
                className={`bg-white rounded-xl border p-5 shadow-sm transition-all hover:border-slate-300 ${
                  isBlocked ? "border-rose-200 bg-rose-50/20" : "border-slate-200"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        {dep.category}
                      </span>
                      <span>•</span>
                      <StatusBadge status={dep.status} />
                      <RiskBadge risk={dep.risk} />
                      <PriorityBadge priority={dep.priority} />
                    </div>
                    <Link
                      href={`/initiatives/${dep.initiative_id}/dependencies/${dep.id}`}
                      className="text-base font-bold text-slate-900 hover:text-blue-600 block"
                    >
                      {dep.team_name}: {dep.dependency_type}
                    </Link>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                      {dep.notes || dep.evidence?.[0] || "No description provided."}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right text-xs text-slate-500">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {dep.target_date
                            ? new Date(dep.target_date).toLocaleDateString()
                            : "No target date"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 justify-end">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{dep.aging_days} days open</span>
                      </div>
                    </div>

                    <Link
                      href={`/initiatives/${dep.initiative_id}/dependencies/${dep.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Update with AI</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

                {isBlocked && dep.blocked_reason && (
                  <div className="mt-3 pt-3 border-t border-rose-100 text-xs text-rose-800 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Blocked:</strong> {dep.blocked_reason}
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
