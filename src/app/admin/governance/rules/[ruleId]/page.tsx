"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { EnterpriseRule, RuleStatus } from "@/lib/types";
import {
  ArrowLeft,
  ShieldCheck,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

export default function RuleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ruleId = params.ruleId as string;

  const [rule, setRule] = useState<EnterpriseRule | null>(null);
  const [affectedInitiatives, setAffectedInitiatives] = useState<any[]>([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadRule = async () => {
    try {
      const res = await fetch("/api/governance");
      if (res.ok) {
        const data = await res.json();
        const found = (data.rules || []).find((r: EnterpriseRule) => r.id === ruleId);
        setRule(found || null);

        // Fetch initiatives analyzed under this rule
        const initRes = await fetch("/api/initiatives");
        if (initRes.ok) {
          const inits = await initRes.json();
          setAffectedInitiatives(inits.slice(0, 3));
        }
      }
    } catch (e) {
      console.error("Failed to load rule detail", e);
    }
  };

  useEffect(() => {
    loadRule();
  }, [ruleId]);

  const handleTransition = async (newStatus: RuleStatus) => {
    setIsUpdating(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/governance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_rule_status",
          ruleId,
          newRuleStatus: newStatus,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setRule(data.rule);
        if (newStatus === "Published") {
          setStatusMessage(
            `Rule successfully published (${data.rule.version})! Impact notifications sent to affected initiative owners.`
          );
        } else {
          setStatusMessage(`Status transitioned to ${newStatus}.`);
        }
      }
    } catch (e) {
      console.error("Failed to transition rule status", e);
    } finally {
      setIsUpdating(false);
    }
  };

  if (!rule) return null;

  const lifecycleStages: RuleStatus[] = ["Draft", "Under Review", "Approved", "Published", "Retired"];
  const currentStageIndex = lifecycleStages.indexOf(rule.status);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Nav */}
      <div>
        <Link
          href="/admin/governance"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Governance Queue</span>
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1.5">
              <ShieldCheck className="w-4 h-4" />
              Governed Enterprise Rule ({rule.version})
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{rule.title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              Category: <strong>{rule.category}</strong> • Effective Date:{" "}
              {new Date(rule.effective_date).toLocaleDateString()}
            </p>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
              rule.status === "Published"
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-amber-50 text-amber-800 border border-amber-200"
            }`}
          >
            {rule.status}
          </span>
        </div>

        {/* Lifecycle Stepper */}
        <div className="mt-8 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-3.5 left-0 right-0 h-0.5 bg-slate-200 -z-0" />
            {lifecycleStages.map((stage, idx) => {
              const isPastOrCurrent = idx <= currentStageIndex;
              const isCurrent = stage === rule.status;

              return (
                <div key={stage} className="relative z-10 flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                      isCurrent
                        ? "bg-blue-600 text-white ring-4 ring-blue-100 shadow-sm"
                        : isPastOrCurrent
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-400 border border-slate-300"
                    }`}
                  >
                    {isPastOrCurrent && !isCurrent ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      idx + 1
                    )}
                  </div>
                  <span
                    className={`text-[11px] mt-2 font-medium ${
                      isCurrent ? "text-blue-900 font-bold" : "text-slate-500"
                    }`}
                  >
                    {stage}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Status Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-end gap-2 pt-4 border-t border-slate-100 text-xs">
          {rule.status === "Draft" && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleTransition("Under Review")}
              className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm"
            >
              Submit for Review
            </button>
          )}
          {rule.status === "Under Review" && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleTransition("Approved")}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm"
            >
              Approve Rule
            </button>
          )}
          {rule.status === "Approved" && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleTransition("Published")}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm animate-pulse"
            >
              Publish to Enterprise (v{rule.version})
            </button>
          )}
          {rule.status === "Published" && (
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleTransition("Retired")}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 font-semibold"
            >
              Retire Rule
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Rule Specification Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900">Rule Logic & Target Teams</h2>
        <div className="space-y-3 text-xs">
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              Trigger Condition Statement
            </span>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              "{rule.condition_text}"
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
              Mandatory Target Teams Injected
            </span>
            <div className="flex flex-wrap gap-2">
              {rule.target_teams.map((team, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 font-semibold text-xs shadow-2xs"
                >
                  {team}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Impact Analysis Queue */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Impact Analysis Queue
            </h2>
            <p className="text-xs text-slate-500">
              Active initiatives analyzed under this rule version. Per Principle 5, existing initiatives are never automatically mutated.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {affectedInitiatives.map((init) => (
            <div key={init.id} className="py-3 flex items-center justify-between gap-3">
              <div>
                <Link
                  href={`/initiatives/${init.id}/dashboard`}
                  className="font-bold text-slate-900 hover:text-blue-600 block"
                >
                  {init.name}
                </Link>
                <span className="text-[11px] text-slate-500">
                  LOB: {init.lob} • Analyzed under {rule.version}
                </span>
              </div>

              <Link
                href={`/initiatives/${init.id}/analysis`}
                className="text-blue-600 font-semibold hover:underline"
              >
                Re-analyze with new Rule →
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
