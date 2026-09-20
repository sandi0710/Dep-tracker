"use client";

import React, { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { VersionDiff } from "@/lib/services/initiative-service";
import {
  ArrowLeft,
  FileDiff,
  PlusCircle,
  MinusCircle,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { ConfidenceBadge } from "@/components/ui/badge";

export default function VersionComparePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params.id as string;
  const v1 = searchParams.get("v1");
  const v2 = searchParams.get("v2");

  const [diff, setDiff] = useState<VersionDiff | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDiff() {
      if (!v1 || !v2) return;
      try {
        const res = await fetch(`/api/initiatives/${id}/compare?v1=${v1}&v2=${v2}`);
        if (res.ok) {
          const data = await res.json();
          setDiff(data);
        }
      } catch (e) {
        console.error("Failed to load diff", e);
      } finally {
        setLoading(false);
      }
    }
    loadDiff();
  }, [id, v1, v2]);

  if (!diff) {
    return (
      <div className="p-8 text-center text-slate-500">
        <p>Could not load version comparison. Please select two valid versions.</p>
        <Link href={`/initiatives/${id}/versions`} className="text-blue-600 underline mt-2 block text-xs">
          Return to Versions History
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Nav */}
      <div>
        <Link
          href={`/initiatives/${id}/versions`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Version History</span>
        </Link>
      </div>

      {/* Hero Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
          <FileDiff className="w-4 h-4" />
          Version Comparison: "What Changed?"
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Comparing Version {diff.v1.version_number} vs Version {diff.v2.version_number}
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-xl">
          Visual before/after diff showing newly uncovered dependencies, elevated confidence ratings, and new architectural evidence.
        </p>

        {/* Versions Pill Strip */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <span className="font-bold text-slate-700 block">Baseline Version {diff.v1.version_number}</span>
            <span className="text-slate-500">{diff.v1.trigger_event}</span>
          </div>
          <span className="text-slate-400 font-bold">➔</span>
          <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-950">
            <span className="font-bold text-blue-900 block">Target Version {diff.v2.version_number}</span>
            <span className="text-blue-700">{diff.v2.trigger_event}</span>
          </div>
        </div>
      </div>

      {/* Diff Categories Cards */}
      <div className="space-y-4">
        {/* 1. Added Dependencies */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider">
            <PlusCircle className="w-4 h-4 text-emerald-600" />
            <span>Newly Added Dependencies ({diff.addedDependencies.length})</span>
          </div>

          {diff.addedDependencies.length === 0 ? (
            <p className="text-xs text-slate-400">No new dependencies introduced.</p>
          ) : (
            <div className="space-y-2">
              {diff.addedDependencies.map((team, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-emerald-50/60 border border-emerald-200 flex items-center justify-between text-xs text-emerald-950"
                >
                  <span className="font-bold">{team}</span>
                  <span className="text-[10px] font-semibold uppercase bg-emerald-100 px-2 py-0.5 rounded text-emerald-800">
                    Added to proposed set
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Confidence Changes */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-700 uppercase tracking-wider">
            <RefreshCw className="w-4 h-4 text-amber-600" />
            <span>Confidence Rating Adjustments ({diff.confidenceChanges.length})</span>
          </div>

          {diff.confidenceChanges.length === 0 ? (
            <p className="text-xs text-slate-400">No confidence rating changes between these versions.</p>
          ) : (
            <div className="space-y-2">
              {diff.confidenceChanges.map((change, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg bg-amber-50/60 border border-amber-200 space-y-1 text-xs text-amber-950"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{change.team}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 line-through text-[11px]">{change.from}</span>
                      <span className="text-amber-800 font-bold">➔</span>
                      <ConfidenceBadge confidence={change.to as any} />
                    </div>
                  </div>
                  {change.reason && (
                    <p className="text-[11px] text-amber-800 italic">
                      Reason: {change.reason}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3. New Evidence Synthesized */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>New Evidence Synthesized ({diff.evidenceChanges.length})</span>
          </div>

          <div className="space-y-2 text-xs">
            {diff.evidenceChanges.map((ev, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-slate-800">{ev.team}</span>
                <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                  {ev.newEvidence.map((snippet, i) => (
                    <li key={i}>{snippet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
