"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, ArrowLeft, ArrowRight, Lightbulb } from "lucide-react";

export default function NewInitiativePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuickTemplate = (templateName: string, templateText: string) => {
    setName(templateName);
    setProblemStatement(templateText);
    const date = new Date();
    date.setMonth(date.getMonth() + 3);
    setTargetDate(date.toISOString().split("T")[0]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !problemStatement.trim()) {
      setError("Please enter both the initiative name and problem statement.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/initiatives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          problem_statement: problemStatement.trim(),
          target_date: targetDate || undefined,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create initiative");
      }

      const created = await res.json();
      router.push(`/initiatives/${created.id}/analysis`);
    } catch (err: any) {
      setError(err.message || "An error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to My Initiatives</span>
        </Link>
      </div>

      {/* Hero Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          Step 1: Define Initiative
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Create New Initiative
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-xl">
          Enter only the initiative name and problem statement. You do not need to manually guess or select teams upfront—the AI analysis engine will identify potential cross-functional dependencies for you.
        </p>

        {/* Quick Fill Templates */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            <span>Try a realistic enterprise sample:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                handleQuickTemplate(
                  "Retail Customer Passkey & Risk-Based MFA",
                  "Replace legacy SMS OTP by rolling out passwordless FIDO2 Passkeys and adaptive risk-based multi-factor authentication across iOS, Android, and web customer portals. Requires token exchange services, biometric fallback, and encrypted customer profile database updates."
                )
              }
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors text-left"
            >
              🔐 Auth Modernization
            </button>
            <button
              type="button"
              onClick={() =>
                handleQuickTemplate(
                  "Commercial Auto Instant Policy Endorsement",
                  "Enable real-time instant endorsement calculation and policy update for commercial auto policyholders via broker portal. Involves mainframe underwriting ledger locks, a new calculation Postgres database, and 30-state regulatory disclosure filings."
                )
              }
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors text-left"
            >
              🚗 Insurance Policy Engine
            </button>
            <button
              type="button"
              onClick={() =>
                handleQuickTemplate(
                  "Fintech Credit Bureau API Integration",
                  "Integrate external credit bureau partner REST API to evaluate instantaneous loan pre-qualification directly on affiliate financial websites, routing requests through the enterprise API gateway with mutual TLS and encryption."
                )
              }
              className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors text-left"
            >
              🌐 External Partner API
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Initiative Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Customer Authentication Modernization"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Problem Statement & Scope <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={5}
              placeholder="Describe the initiative, systems involved, user impacts, customer-facing interfaces, or data stores being added or modified..."
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none transition-all"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Be as specific as you can about platforms, APIs, database needs, and customer touchpoints.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Target Completion Date <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <Link
              href="/"
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSubmitting ? "Analyzing..." : "Analyze Initiative"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
