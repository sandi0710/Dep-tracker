"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { KnowledgeGap } from "@/lib/types";
import { Modal } from "@/components/ui/modal";
import {
  AlertCircle,
  PlusCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
} from "lucide-react";

export default function KnowledgeGapsPage() {
  const [gaps, setGaps] = useState<KnowledgeGap[]>([]);
  const [loading, setLoading] = useState(true);

  // Convert to Team modal state
  const [selectedGap, setSelectedGap] = useState<KnowledgeGap | null>(null);
  const [teamName, setTeamName] = useState("");
  const [teamCategory, setTeamCategory] = useState("External");
  const [teamDescription, setTeamDescription] = useState("");
  const [teamTriggers, setTeamTriggers] = useState("");

  const loadGaps = async () => {
    try {
      const res = await fetch("/api/knowledge-base");
      if (res.ok) {
        const data = await res.json();
        setGaps(data.knowledgeGaps || []);
      }
    } catch (e) {
      console.error("Failed to load knowledge gaps", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGaps();
  }, []);

  const openConvertModal = (gap: KnowledgeGap) => {
    setSelectedGap(gap);
    setTeamName(gap.team_name);
    setTeamCategory(gap.category);
    setTeamDescription(`Enterprise team configured to govern: ${gap.team_name}. Discovered during initiative analysis.`);
    setTeamTriggers(gap.team_name.toLowerCase().split(" ").join(", "));
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGap) return;

    try {
      const res = await fetch("/api/knowledge-base", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "convert_gap",
          gapId: selectedGap.id,
          team: {
            name: teamName,
            category: teamCategory,
            description: teamDescription,
            triggers: teamTriggers.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
          },
        }),
      });

      if (res.ok) {
        setSelectedGap(null);
        await loadGaps();
      }
    } catch (e) {
      console.error("Failed to convert gap", e);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-purple-600 uppercase tracking-wider mb-2">
          <AlertCircle className="w-4 h-4" />
          Enterprise Knowledge Gaps
        </div>
        <h1 className="text-2xl font-bold text-slate-900">
          Unconfigured Teams Identified by AI
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          When the AI identifies dependencies outside the current Enterprise Knowledge Base, they are captured here. Admins can review the evidence and formally adopt them into enterprise configuration.
        </p>
      </div>

      {/* Gaps List */}
      <div className="space-y-3">
        {gaps.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
            No active enterprise knowledge gaps recorded.
          </div>
        ) : (
          gaps.map((gap) => (
            <div
              key={gap.id}
              className={`bg-white rounded-xl border p-5 shadow-sm space-y-3 transition-all ${
                gap.resolved ? "border-slate-200 bg-slate-50 opacity-60" : "border-purple-200"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                      Not currently in Enterprise KB
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-medium text-slate-600">
                      Category: {gap.category}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{gap.team_name}</h3>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    Discovered on Initiative: <strong>{gap.initiative_id}</strong>
                  </span>
                </div>

                {!gap.resolved ? (
                  <button
                    type="button"
                    onClick={() => openConvertModal(gap)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold shadow-sm transition-all shrink-0"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add to Enterprise Knowledge Base</span>
                  </button>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Adopted into KB
                  </span>
                )}
              </div>

              {/* Evidence */}
              <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">
                  Discovery Evidence:
                </span>
                <ul className="list-disc pl-4 text-slate-600 space-y-0.5">
                  {gap.evidence.map((ev, i) => (
                    <li key={i}>{ev}</li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>
                  PM Confirmation Status:{" "}
                  <strong>{gap.pm_confirmed ? "Confirmed by PM" : "Pending Confirmation"}</strong>
                </span>
                <span>{new Date(gap.created_at).toLocaleString()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Convert Gap to Team Modal */}
      <Modal
        isOpen={Boolean(selectedGap)}
        onClose={() => setSelectedGap(null)}
        title="Formally Adopt into Enterprise Knowledge Base"
        description="Configure this team and its semantic triggers to be automatically recognized in future initiative analyses."
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelectedGap(null)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConvert}
              className="px-4 py-1.5 text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow-sm"
            >
              Adopt Team into KB
            </button>
          </>
        }
      >
        <form onSubmit={handleConvert} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Team Name</label>
            <input
              type="text"
              required
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-purple-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Category</label>
            <select
              value={teamCategory}
              onChange={(e) => setTeamCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-purple-600"
            >
              <option value="Business">Business</option>
              <option value="Technology">Technology</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Data">Data</option>
              <option value="Security">Security</option>
              <option value="Design">Design</option>
              <option value="Governance">Governance</option>
              <option value="Testing">Testing</option>
              <option value="External">External</option>
              <option value="Customer / Go-to-Market">Customer / Go-to-Market</option>
              <option value="Downstream">Downstream</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={teamDescription}
              onChange={(e) => setTeamDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-purple-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Semantic Triggers (comma-separated)
            </label>
            <input
              type="text"
              value={teamTriggers}
              onChange={(e) => setTeamTriggers(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-purple-600"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
