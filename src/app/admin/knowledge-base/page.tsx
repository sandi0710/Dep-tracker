"use client";

import React, { useState, useEffect } from "react";
import { EnterpriseTeam } from "@/lib/types";
import { Modal } from "@/components/ui/modal";
import {
  BookOpen,
  PlusCircle,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Edit,
  Power,
  Layers,
} from "lucide-react";

export default function KnowledgeBasePage() {
  const [teams, setTeams] = useState<EnterpriseTeam[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  // Modal state
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<EnterpriseTeam | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Technology");
  const [description, setDescription] = useState("");
  const [applicableLobs, setApplicableLobs] = useState("All");
  const [keywords, setKeywords] = useState("");

  const loadTeams = async () => {
    try {
      const res = await fetch("/api/knowledge-base");
      if (res.ok) {
        const data = await res.json();
        setTeams(data.teams || []);
      }
    } catch (e) {
      console.error("Failed to load teams", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const openNewTeamModal = () => {
    setEditingTeam(null);
    setName("");
    setCategory("Technology");
    setDescription("");
    setApplicableLobs("All");
    setKeywords("");
    setTeamModalOpen(true);
  };

  const openEditTeamModal = (t: EnterpriseTeam) => {
    setEditingTeam(t);
    setName(t.name);
    setCategory(t.category);
    setDescription(t.description);
    setApplicableLobs(t.applicable_lobs.join(", "));
    setKeywords(t.keywords_triggers.join(", "));
    setTeamModalOpen(true);
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Partial<EnterpriseTeam> = {
        id: editingTeam ? editingTeam.id : `team-${Date.now()}`,
        name,
        category,
        description,
        applicable_lobs: applicableLobs.split(",").map((s) => s.trim()),
        keywords_triggers: keywords.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean),
        is_active: editingTeam ? editingTeam.is_active : true,
      };

      const res = await fetch("/api/knowledge-base", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_team",
          team: payload,
        }),
      });

      if (res.ok) {
        setTeamModalOpen(false);
        await loadTeams();
      }
    } catch (e) {
      console.error("Failed to save team", e);
    }
  };

  const handleToggleActive = async (teamId: string) => {
    try {
      const res = await fetch("/api/knowledge-base", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teamId }),
      });
      if (res.ok) {
        await loadTeams();
      }
    } catch (e) {
      console.error("Failed to toggle team active status", e);
    }
  };

  const categories = Array.from(new Set(teams.map((t) => t.category)));

  const filtered = teams.filter((t) => {
    const matchSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.keywords_triggers.some((k) => k.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchCat = selectedCategory === "all" ? true : t.category === selectedCategory;
    return matchSearch && matchCat;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <BookOpen className="w-4 h-4" />
              Enterprise Knowledge Base (Configuration)
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Enterprise Teams & Semantic Triggers
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              Configure cross-functional enterprise teams, keyword triggers, and LOB ownership that seed the AI dependency reasoning engine.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewTeamModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Enterprise Team</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search teams, keywords, or triggers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 text-xs"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-1.5 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs"
          >
            <option value="all">All Taxonomy Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Teams Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((t) => (
          <div
            key={t.id}
            className={`bg-white rounded-xl border p-5 shadow-sm space-y-3 transition-all ${
              t.is_active ? "border-slate-200" : "border-slate-200 bg-slate-50/60 opacity-60"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  {t.category}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5">{t.name}</h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditTeamModal(t)}
                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Edit team"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(t.id)}
                  className={`p-1 rounded-lg transition-colors ${
                    t.is_active
                      ? "text-emerald-600 hover:bg-emerald-50"
                      : "text-slate-400 hover:bg-slate-200"
                  }`}
                  title={t.is_active ? "Deactivate team" : "Activate team"}
                >
                  <Power className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
              {t.description}
            </p>

            {/* Triggers */}
            <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                Keyword Triggers ({t.keywords_triggers.length})
              </span>
              <div className="flex flex-wrap gap-1">
                {t.keywords_triggers.map((trigger, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px] text-slate-700"
                  >
                    {trigger}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400">
              <span>LOBs: {t.applicable_lobs.join(", ")}</span>
              <span>{t.is_active ? "Active" : "Inactive"}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Team Modal */}
      <Modal
        isOpen={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        title={editingTeam ? "Edit Enterprise Team" : "Add Enterprise Team to Knowledge Base"}
        footer={
          <>
            <button
              type="button"
              onClick={() => setTeamModalOpen(false)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveTeam}
              className="px-4 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm"
            >
              Save Team
            </button>
          </>
        }
      >
        <form onSubmit={handleSaveTeam} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Team Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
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
            <label className="block font-bold text-slate-700 mb-1">
              Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Applicable LOBs (comma-separated)
            </label>
            <input
              type="text"
              value={applicableLobs}
              onChange={(e) => setApplicableLobs(e.target.value)}
              placeholder="e.g. Consumer Banking, Wealth, All"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Keywords & Triggers (comma-separated)
            </label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g. auth, passkey, fido, mfa, sso"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
