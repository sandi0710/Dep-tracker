"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Initiative,
  Dependency,
  DependencyRecommendation,
} from "@/lib/types";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge, RiskBadge, PriorityBadge } from "@/components/ui/badge";
import {
  Layers,
  AlertTriangle,
  Clock,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  ArrowRight,
  UploadCloud,
  History,
  FileCheck2,
  Calendar,
  UserCheck,
  Building2,
  GitBranch,
} from "lucide-react";

export default function InitiativeDashboardPage() {
  const params = useParams();
  const id = params.id as string;

  const [initiative, setInitiative] = useState<Initiative | null>(null);
  const [dependencies, setDependencies] = useState<Dependency[]>([]);
  const [recommendations, setRecommendations] = useState<DependencyRecommendation[]>([]);
  const [monitoringInsights, setMonitoringInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/initiatives/${id}`);
        if (res.ok) {
          const data = await res.json();
          setInitiative(data.initiative);
          setDependencies(data.dependencies || []);
          setRecommendations(data.recommendations || []);
          setMonitoringInsights(data.monitoringInsights || []);
        }
      } catch (e) {
        console.error("Dashboard load failed", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (!initiative) return null;

  // Metric counts
  const total = dependencies.length;
  const highPriority = dependencies.filter((d) => d.priority === "Critical" || d.priority === "High").length;
  const atRisk = dependencies.filter((d) => d.risk === "High" || d.risk === "Critical").length;
  const blocked = dependencies.filter((d) => d.status === "Blocked").length;
  const completed = dependencies.filter((d) => d.status === "Completed").length;
  const needsDecision = recommendations.filter(
    (r) => r.status === "Recommended" || r.status === "Needs Validation"
  ).length;

  const teamsInvolved = Array.from(new Set(dependencies.map((d) => d.team_name)));

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 text-xs font-semibold text-blue-600 uppercase tracking-wider">
              <span>{initiative.lob || "Enterprise Digital"}</span>
              <span>•</span>
              <span>{initiative.capability || "Capability"}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{initiative.name}</h1>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              {initiative.problem_statement}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/initiatives/${id}/recommendations`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Review Recommendations</span>
              {needsDecision > 0 && (
                <span className="ml-1 px-1.5 py-0.2 bg-white/20 rounded-full text-[10px]">
                  {needsDecision}
                </span>
              )}
            </Link>

            <Link
              href={`/initiatives/${id}/architecture`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-slate-400" />
              <span>Upload Architecture</span>
            </Link>

            <Link
              href={`/initiatives/${id}/versions`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
            >
              <History className="w-4 h-4 text-slate-400" />
              <span>Version History</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Top 6 Executive Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <MetricCard
          title="Total Work Items"
          value={total}
          subtitle="Confirmed tracker items"
          icon={Layers}
        />
        <MetricCard
          title="High Priority"
          value={highPriority}
          subtitle="Critical path dependencies"
          icon={Clock}
          variant={highPriority > 0 ? "warning" : "default"}
        />
        <MetricCard
          title="At Risk"
          value={atRisk}
          subtitle="Potential delivery delay"
          icon={AlertTriangle}
          variant={atRisk > 0 ? "warning" : "default"}
        />
        <MetricCard
          title="Blocked"
          value={blocked}
          subtitle="Immediate action required"
          icon={AlertTriangle}
          variant={blocked > 0 ? "danger" : "default"}
        />
        <MetricCard
          title="Completed"
          value={completed}
          subtitle="Resolved work items"
          icon={CheckCircle2}
          variant="success"
        />
        <MetricCard
          title="Needs Decision"
          value={needsDecision}
          subtitle="Pending PM confirmation"
          icon={HelpCircle}
          variant={needsDecision > 0 ? "info" : "default"}
        />
      </div>

      {/* AI Proactive Insights & Shared Dependencies Card */}
      <div className="bg-gradient-to-r from-blue-900 to-slate-900 text-white rounded-xl p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
            <Sparkles className="w-4 h-4 text-sky-400" />
            <span>AI Proactive Monitoring & Capacity Signals</span>
          </div>
          <span className="text-[10px] text-slate-400">Continuous Evaluation</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {monitoringInsights.length === 0 ? (
            <div className="col-span-3 text-xs text-slate-300 py-2">
              All dependencies are progressing according to schedule with no active blockers.
            </div>
          ) : (
            monitoringInsights.map((insight, i) => (
              <div
                key={i}
                className="bg-white/10 rounded-lg p-3 border border-white/10 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  {insight.severity === "critical" ? (
                    <span className="w-2 h-2 rounded-full bg-rose-400 shrink-0" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                  )}
                  <span>{insight.title}</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                  {insight.description}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Grid: Work Items Preview + Teams Involved */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Confirmed Dependencies */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Tracked Dependencies
              </h2>
              <p className="text-xs text-slate-500">
                Summary of active dependencies for this delivery initiative.
              </p>
            </div>
            <Link
              href={`/initiatives/${id}/dependencies`}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>Full Tracker</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {dependencies.slice(0, 5).map((dep) => (
              <div
                key={dep.id}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/50 rounded-lg px-2"
              >
                <div>
                  <Link
                    href={`/initiatives/${id}/dependencies/${dep.id}`}
                    className="font-semibold text-xs text-slate-900 hover:text-blue-600 block"
                  >
                    {dep.team_name}
                  </Link>
                  <span className="text-[11px] text-slate-500">
                    {dep.dependency_type} • Owner: <strong>{dep.owner_name}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge status={dep.status} />
                  <PriorityBadge priority={dep.priority} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Teams Involved & Shared Dependencies */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <span>Teams Involved ({teamsInvolved.length})</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cross-functional enterprise teams engaged on this initiative.
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {teamsInvolved.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-purple-600" />
              <span>Shared Dependencies</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Enterprise teams shared across multiple initiatives.
            </p>

            <div className="mt-3 space-y-2 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-800">
                  Database Administration (DBA)
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Used by 3 initiatives • Currently reviewing schema on 2 initiatives
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <div className="font-semibold text-slate-800">
                  Enterprise API & Gateway
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Used by 4 initiatives • Shared gateway contract governance
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
