"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AnalysisVersion } from "@/lib/types";
import {
  History,
  ArrowLeft,
  ArrowRight,
  GitBranch,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  FileDiff,
} from "lucide-react";

export default function VersionsHistoryPage() {
  const params = useParams();
  const id = params.id as string;

  const [versions, setVersions] = useState<AnalysisVersion[]>([]);
  const [selectedV1, setSelectedV1] = useState<string>("");
  const [selectedV2, setSelectedV2] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/initiatives/${id}/versions`);
        if (res.ok) {
          const data = await res.json();
          setVersions(data);
          if (data.length >= 2) {
            setSelectedV1(data[data.length - 2].id);
            setSelectedV2(data[data.length - 1].id);
          } else if (data.length === 1) {
            setSelectedV1(data[0].id);
            setSelectedV2(data[0].id);
          }
        }
      } catch (e) {
        console.error("Failed to load versions", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Nav */}
      <div>
        <Link
          href={`/initiatives/${id}/dashboard`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Initiative Dashboard</span>
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
              <History className="w-4 h-4" />
              Analysis Version History & Audit Trace
            </div>
            <h1 className="text-xl font-bold text-slate-900">
              Evolution of Dependency Decisions
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Every meaningful change creates an auditable version snapshot. Compare any two versions to inspect what dependencies were added, modified, or re-weighted.
            </p>
          </div>

          {/* Quick Compare CTA */}
          {versions.length >= 2 && (
            <Link
              href={`/initiatives/${id}/compare?v1=${selectedV1}&v2=${selectedV2}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <FileDiff className="w-4 h-4" />
              <span>Compare Selected Versions</span>
            </Link>
          )}
        </div>
      </div>

      {/* Version Selector Bar (for side-by-side comparison) */}
      {versions.length >= 2 && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-700">Compare Baseline:</span>
            <select
              value={selectedV1}
              onChange={(e) => setSelectedV1(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  Version {v.version_number} — {v.trigger_event}
                </option>
              ))}
            </select>

            <span className="font-bold text-slate-700">With:</span>
            <select
              value={selectedV2}
              onChange={(e) => setSelectedV2(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 font-medium"
            >
              {versions.map((v) => (
                <option key={v.id} value={v.id}>
                  Version {v.version_number} — {v.trigger_event}
                </option>
              ))}
            </select>
          </div>

          <Link
            href={`/initiatives/${id}/compare?v1=${selectedV1}&v2=${selectedV2}`}
            className="text-blue-600 font-bold hover:underline flex items-center gap-1"
          >
            <span>Launch "What Changed?" Diff</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Chronological Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Chronological Timeline
        </h2>

        <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-200">
          {versions.map((version) => (
            <div key={version.id} className="relative flex items-start gap-4 pl-1">
              <div className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 z-10 shadow-xs">
                {version.version_number}
              </div>

              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">
                      Version {version.version_number}: {version.trigger_event}
                    </span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 font-semibold px-2 py-0.5 rounded">
                      KB {version.kb_version}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {new Date(version.created_at).toLocaleString()}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {version.summary}
                </p>

                {/* Diff summary badges */}
                {version.diff_data && (
                  <div className="pt-2 flex flex-wrap gap-2 text-[11px]">
                    {version.diff_data.added?.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                        +{version.diff_data.added.length} Added ({version.diff_data.added.join(", ")})
                      </span>
                    )}
                    {version.diff_data.changed?.length > 0 && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                        ~{version.diff_data.changed.length} Confidence Changes
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
