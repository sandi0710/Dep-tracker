"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRole } from "@/components/role-context";
import { Initiative, Dependency } from "@/lib/types";
import { StatusBadge, RiskBadge, PriorityBadge } from "@/components/ui/badge";
import { MetricCard } from "@/components/ui/metric-card";
import {
  FolderGit2,
  PlusCircle,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Layers,
  ArrowRight,
  Search,
  Filter,
  ShieldCheck,
  BookOpen,
  Scale,
  Sparkles,
  HelpCircle,
} from "lucide-react";

export default function HomePage() {
  const { currentRole, currentUser } = useRole();
  const [initiatives, setInitiatives] = useState<Initiative[]>([]);
  const [allDependencies, setAllDependencies] = useState<Dependency[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [initRes, depRes] = await Promise.all([
          fetch("/api/initiatives"),
          fetch("/api/dependencies"),
        ]);
        if (initRes.ok) {
          const inits = await initRes.json();
          setInitiatives(inits);
        }
        if (depRes.ok) {
          const deps = await depRes.json();
          setAllDependencies(deps);
        }
      } catch (e) {
        console.error("Failed to load home data", e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Filter initiatives
  const filteredInitiatives = initiatives.filter((init) => {
    const matchesSearch =
      init.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      init.problem_statement.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (init.lob && init.lob.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus =
      statusFilter === "all" ? true : init.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate high-level portfolio metrics
  const totalDeps = allDependencies.length;
  const blockedDeps = allDependencies.filter((d) => d.status === "Blocked").length;
  const atRiskDeps = allDependencies.filter((d) => d.risk === "High" || d.risk === "Critical").length;
  const completedDeps = allDependencies.filter((d) => d.status === "Completed").length;

  return (
    <div className="space-y-8">
      {/* Top Banner & Hero Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
              Enterprise Dependency Intelligence
            </span>
            <span className="text-xs text-slate-400">
              Active Persona: <strong className="text-white capitalize">{currentRole.replace("_", " ")}</strong>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Find dependencies before they become blockers.
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-2xl">
            AI-assisted cross-functional discovery, explainable recommendations, and proactive health monitoring across enterprise systems.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {currentRole === "product_manager" && (
            <Link
              href="/initiatives/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-md transition-all hover:scale-[1.02]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Initiative</span>
            </Link>
          )}
          {currentRole === "dependency_owner" && (
            <Link
              href="/my-dependencies"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow-md transition-all"
            >
              <span>View My Assigned Work</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          {currentRole === "admin" && (
            <Link
              href="/admin/governance"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-md transition-all"
            >
              <span>Review Governance Queue</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Portfolio Overview Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Dependencies"
          value={totalDeps}
          subtitle="Across active initiatives"
          icon={Layers}
          variant="default"
        />
        <MetricCard
          title="Blocked Dependencies"
          value={blockedDeps}
          subtitle="Requires immediate unblocking"
          icon={AlertTriangle}
          variant={blockedDeps > 0 ? "danger" : "default"}
        />
        <MetricCard
          title="High / Critical Risk"
          value={atRiskDeps}
          subtitle="Under proactive observation"
          icon={Clock}
          variant={atRiskDeps > 0 ? "warning" : "default"}
        />
        <MetricCard
          title="Completed"
          value={completedDeps}
          subtitle="Resolved work items"
          icon={CheckCircle2}
          variant="success"
        />
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FolderGit2 className="w-5 h-5 text-blue-600" />
              <span>{currentRole === "admin" ? "Enterprise Initiatives Directory" : "My Initiatives"}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select an initiative to view recommendations, dependency tracker, architecture insights, and versions.
            </p>
          </div>

          {/* Search & Status Filter */}
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Filter initiatives..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-blue-500 focus:outline-none w-48 sm:w-60"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-1.5 px-3 text-xs rounded-lg border border-slate-200 bg-white text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="In Tracking">In Tracking</option>
              <option value="Needs Validation">Needs Validation</option>
              <option value="Analyzing">Analyzing</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Initiatives List Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-5">Initiative</th>
                <th className="py-3 px-4">Line of Business</th>
                <th className="py-3 px-4">Dependencies</th>
                <th className="py-3 px-4">Risk Profile</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Target Date</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInitiatives.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-slate-400">
                    No initiatives found matching your search.
                  </td>
                </tr>
              ) : (
                filteredInitiatives.map((init) => {
                  const initDeps = allDependencies.filter((d) => d.initiative_id === init.id);
                  const hasBlocked = initDeps.some((d) => d.status === "Blocked");
                  const hasRisk = initDeps.some((d) => d.risk === "High" || d.risk === "Critical");

                  return (
                    <tr key={init.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-5">
                        <Link
                          href={`/initiatives/${init.id}/dashboard`}
                          className="font-bold text-slate-900 hover:text-blue-600 block text-sm"
                        >
                          {init.name}
                        </Link>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 max-w-md">
                          {init.problem_statement}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-slate-700 font-medium">
                        {init.lob || "Enterprise Digital"}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700">
                            {initDeps.length} tracked
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        {hasBlocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <AlertTriangle className="w-3 h-3 text-rose-600" />
                            Blocked Work Item
                          </span>
                        ) : hasRisk ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                            <Clock className="w-3 h-3 text-amber-600" />
                            At Risk
                          </span>
                        ) : (
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-medium border border-emerald-200">
                            Healthy
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-4">
                        <StatusBadge status={init.status as any} />
                      </td>
                      <td className="py-4 px-4 text-slate-600">
                        {init.target_date ? new Date(init.target_date).toLocaleDateString() : "TBD"}
                      </td>
                      <td className="py-4 px-4 text-right">
                        <Link
                          href={`/initiatives/${init.id}/dashboard`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
                        >
                          <span>Dashboard</span>
                          <ArrowRight className="w-3.5 h-3.5" />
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

      {/* Admin Quick Governance Widget */}
      {currentRole === "admin" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/admin/knowledge-base"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm transition-all flex items-start gap-3"
          >
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Knowledge Base Teams</div>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage 16 enterprise teams, keyword triggers, and applicable lines of business.
              </p>
            </div>
          </Link>
          <Link
            href="/admin/governance"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm transition-all flex items-start gap-3"
          >
            <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Governance Queue</div>
              <p className="text-xs text-slate-500 mt-0.5">
                Review 1 emerging historical pattern from PM decisions waiting for approval.
              </p>
            </div>
          </Link>
          <Link
            href="/admin/knowledge-gaps"
            className="p-5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm transition-all flex items-start gap-3"
          >
            <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Knowledge Gaps</div>
              <p className="text-xs text-slate-500 mt-0.5">
                2 dependencies identified by AI not currently in enterprise configuration.
              </p>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
