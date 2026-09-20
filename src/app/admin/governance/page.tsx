"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { GovernanceQueueItem, EnterpriseRule } from "@/lib/types";
import {
  Scale,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Layers,
  History,
} from "lucide-react";

export default function GovernancePage() {
  const [queue, setQueue] = useState<GovernanceQueueItem[]>([]);
  const [rules, setRules] = useState<EnterpriseRule[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const res = await fetch("/api/governance");
      if (res.ok) {
        const data = await res.json();
        setQueue(data.queue || []);
        setRules(data.rules || []);
      }
    } catch (e) {
      console.error("Failed to load governance data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateStatus = async (
    queueId: string,
    status: "Approved" | "Rejected" | "Deferred"
  ) => {
    try {
      const res = await fetch("/api/governance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_queue_status",
          queueId,
          status,
        }),
      });

      if (res.ok) {
        await loadData();
      }
    } catch (e) {
      console.error("Failed to update governance status", e);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-2">
          <Scale className="w-4 h-4" />
          Enterprise Governance & Historical Pattern Oversight
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Governance Queue & Governed Enterprise Rules
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Historical patterns detected across PM decisions are held here for admin review. Governed enterprise rules have a full formal lifecycle: <em>Draft ➔ Under Review ➔ Approved ➔ Published ➔ Retired</em>.
        </p>
      </div>

      {/* Section 1: Emerging Patterns in Governance Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Emerging Historical Patterns ({queue.length})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Recurring dependency associations discovered from previous PM delivery decisions.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {queue.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
              No emerging patterns pending governance review.
            </div>
          ) : (
            queue.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        {item.frequency} Repeated Occurrences
                      </span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs font-semibold text-slate-600">
                        Status: {item.status}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">
                      {item.pattern_name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed max-w-3xl">
                      {item.description}
                    </p>
                  </div>

                  {/* Actions */}
                  {item.status === "Under Review" ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(item.id, "Approved")}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Pattern</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(item.id, "Deferred")}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        Defer
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(item.id, "Rejected")}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-semibold transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                      Decision: {item.status}
                    </span>
                  )}
                </div>

                {/* Proposed Enterprise Rule Blueprint */}
                {item.proposed_rule && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Proposed Governed Rule Blueprint
                    </span>
                    <div className="font-bold text-slate-900">{item.proposed_rule.title}</div>
                    <p className="text-slate-600 italic">"{item.proposed_rule.condition}"</p>
                    <div className="text-[11px] text-slate-500 pt-1">
                      Target Teams: <strong>{item.proposed_rule.target_teams.join(", ")}</strong>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-1">
                  <span>Supporting Initiatives: {item.supporting_initiative_ids.join(", ")}</span>
                  <span>Impact: {item.potential_future_impact}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Section 2: Governed Enterprise Rules Directory */}
      <div className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Governed Enterprise Rules ({rules.length})</span>
          </h2>
          <p className="text-xs text-slate-500">
            Explicit corporate policies that automatically introduce high-confidence dependencies into matching initiatives.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Rule Title</th>
                <th className="py-3 px-4">Condition Trigger</th>
                <th className="py-3 px-4">Target Teams</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Effective Date</th>
                <th className="py-3 px-4 text-right">Lifecycle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rules.map((rule) => (
                <tr key={rule.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    <Link
                      href={`/admin/governance/rules/${rule.id}`}
                      className="hover:text-blue-600 block"
                    >
                      {rule.title}
                    </Link>
                    <span className="text-[10px] text-slate-400 font-normal">
                      Category: {rule.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 max-w-sm">
                    {rule.condition_text}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1">
                      {rule.target_teams.map((t, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 rounded bg-slate-100 font-semibold text-[10px] text-slate-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        rule.status === "Published"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : rule.status === "Draft"
                          ? "bg-slate-100 text-slate-600"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {rule.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">
                    {rule.version}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {new Date(rule.effective_date).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href={`/admin/governance/rules/${rule.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold text-blue-600 hover:bg-blue-50"
                    >
                      <span>Manage</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
