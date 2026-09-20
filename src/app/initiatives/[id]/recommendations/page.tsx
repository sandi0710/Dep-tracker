"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  DependencyRecommendation,
  ConfidenceLevel,
  Classification,
} from "@/lib/types";
import {
  ConfidenceBadge,
  ClassificationBadge,
  Badge,
} from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import {
  Sparkles,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ShieldAlert,
  PlusCircle,
  HelpCircle,
  FileCheck2,
  Info,
  Layers,
  ArrowLeft,
} from "lucide-react";

export default function RecommendationsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [recommendations, setRecommendations] = useState<DependencyRecommendation[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals state
  const [rejectModalId, setRejectModalId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("Not applicable to this phase");
  const [bulkConfirmModalOpen, setBulkConfirmModalOpen] = useState(false);
  const [manualDepModalOpen, setManualDepModalOpen] = useState(false);

  // Manual dependency form state
  const [manualTeamName, setManualTeamName] = useState("");
  const [manualCategory, setManualCategory] = useState("Technology");
  const [manualType, setManualType] = useState("");
  const [manualWhy, setManualWhy] = useState("");

  const loadRecommendations = async () => {
    try {
      const res = await fetch(`/api/initiatives/${id}/recommendations`);
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data);
      }
    } catch (e) {
      console.error("Failed to load recommendations", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [id]);

  // Statistics
  const total = recommendations.length;
  const highCount = recommendations.filter((r) => r.confidence === "High").length;
  const medCount = recommendations.filter((r) => r.confidence === "Medium").length;
  const potCount = recommendations.filter((r) => r.confidence === "Potential").length;
  const pendingDecisions = recommendations.filter(
    (r) => r.status === "Recommended" || r.status === "Needs Validation"
  ).length;

  const toggleExpand = (recId: string) => {
    setExpandedId(expandedId === recId ? null : recId);
  };

  const handleSingleConfirm = async (recId: string) => {
    try {
      const res = await fetch(`/api/initiatives/${id}/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm_single",
          recommendationId: recId,
        }),
      });
      if (res.ok) {
        await loadRecommendations();
      }
    } catch (e) {
      console.error("Failed to confirm recommendation", e);
    }
  };

  const handleSingleReject = async () => {
    if (!rejectModalId) return;
    try {
      const res = await fetch(`/api/initiatives/${id}/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reject_single",
          recommendationId: rejectModalId,
          reason: rejectionReason,
        }),
      });
      if (res.ok) {
        setRejectModalId(null);
        await loadRecommendations();
      }
    } catch (e) {
      console.error("Failed to reject recommendation", e);
    }
  };

  const handleConfirmAllHighConfidence = async () => {
    const highIds = recommendations
      .filter((r) => r.confidence === "High" && (r.status === "Recommended" || r.status === "Needs Validation"))
      .map((r) => r.id);

    try {
      const res = await fetch(`/api/initiatives/${id}/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk_decisions",
          confirmIds: highIds,
          rejectIds: [],
        }),
      });
      if (res.ok) {
        await loadRecommendations();
      }
    } catch (e) {
      console.error("Bulk high confirm failed", e);
    }
  };

  const handleBulkConfirmSelected = async () => {
    try {
      const res = await fetch(`/api/initiatives/${id}/recommendations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk_decisions",
          confirmIds: selectedIds,
          rejectIds: [],
        }),
      });
      if (res.ok) {
        setSelectedIds([]);
        setBulkConfirmModalOpen(false);
        await loadRecommendations();
      }
    } catch (e) {
      console.error("Bulk confirm failed", e);
    }
  };

  const handleAddManualDependency = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTeamName || !manualType) return;

    try {
      const res = await fetch("/api/dependencies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initiative_id: id,
          team_name: manualTeamName,
          category: manualCategory,
          dependency_type: manualType,
          why: manualWhy || "Manually identified by PM (AI Miss)",
        }),
      });

      if (res.ok) {
        setManualDepModalOpen(false);
        setManualTeamName("");
        setManualType("");
        setManualWhy("");
        router.push(`/initiatives/${id}/dependencies`);
      }
    } catch (e) {
      console.error("Manual add failed", e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Nav Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href={`/initiatives/${id}/dashboard`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Initiative Dashboard</span>
        </Link>
        <Link
          href={`/initiatives/${id}/dependencies`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
        >
          <span>Go to Confirmed Dependency Tracker</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Hero Header & Decision Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              Proposed Dependency Intelligence Set
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              Dependency Recommendations
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Review AI-identified dependencies before confirming them into real trackable work items. AI proposes; you decide.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-xs">
            <span className="font-bold text-slate-900 px-2 py-1 bg-white rounded-lg shadow-2xs">
              {total} Identified
            </span>
            <span className="text-emerald-700 font-semibold px-2 py-1 bg-emerald-50 rounded-lg">
              {highCount} High
            </span>
            <span className="text-amber-700 font-semibold px-2 py-1 bg-amber-50 rounded-lg">
              {medCount} Medium
            </span>
            <span className="text-purple-700 font-semibold px-2 py-1 bg-purple-50 rounded-lg">
              {potCount} Potential
            </span>
          </div>
        </div>

        {/* Action Callout Bar */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="text-xs text-slate-600 flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-500" />
            <span>
              <strong>{pendingDecisions} dependencies</strong> need PM decision.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setManualDepModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Manual Dependency</span>
            </button>

            {highCount > 0 && (
              <button
                type="button"
                onClick={handleConfirmAllHighConfidence}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Confirm All High Confidence</span>
              </button>
            )}

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setBulkConfirmModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <span>Bulk Confirm ({selectedIds.length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Recommendations Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4 w-8">
                  <input
                    type="checkbox"
                    aria-label="Select all"
                    checked={
                      selectedIds.length > 0 &&
                      selectedIds.length === recommendations.filter((r) => r.status !== "Confirmed").length
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(
                          recommendations.filter((r) => r.status !== "Confirmed").map((r) => r.id)
                        );
                      } else {
                        setSelectedIds([]);
                      }
                    }}
                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="py-3 px-4">Team</th>
                <th className="py-3 px-4">Dependency Type</th>
                <th className="py-3 px-4">Confidence</th>
                <th className="py-3 px-4">Why Identified</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recommendations.map((rec) => {
                const isExpanded = expandedId === rec.id;
                const isConfirmed = rec.status === "Confirmed";
                const isRejected = rec.status === "Rejected";

                return (
                  <React.Fragment key={rec.id}>
                    <tr
                      className={`hover:bg-slate-50/70 transition-colors ${
                        isExpanded ? "bg-slate-50/50" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        {!isConfirmed && (
                          <input
                            type="checkbox"
                            aria-label={`Select ${rec.team_name}`}
                            checked={selectedIds.includes(rec.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds([...selectedIds, rec.id]);
                              } else {
                                setSelectedIds(selectedIds.filter((id) => id !== rec.id));
                              }
                            }}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                        )}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <button
                          type="button"
                          onClick={() => toggleExpand(rec.id)}
                          className="flex items-center gap-1.5 hover:text-blue-600 text-left"
                        >
                          <span>{rec.team_name}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">
                        {rec.dependency_type}
                      </td>
                      <td className="py-3 px-4">
                        <ConfidenceBadge confidence={rec.confidence} />
                      </td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate" title={rec.why}>
                        {rec.why}
                      </td>
                      <td className="py-3 px-4">
                        {isConfirmed ? (
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            Confirmed
                          </span>
                        ) : isRejected ? (
                          <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            Rejected
                          </span>
                        ) : rec.status === "Needs Validation" ? (
                          <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            Needs Validation
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                            Recommended
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {!isConfirmed && !isRejected ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSingleConfirm(rec.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-[11px] transition-colors"
                              title="Confirm as active tracker item"
                            >
                              <Check className="w-3 h-3" />
                              <span>Confirm</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectModalId(rec.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-[11px] transition-colors"
                              title="Reject recommendation"
                            >
                              <X className="w-3 h-3" />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : isConfirmed ? (
                          <Link
                            href={`/initiatives/${id}/dependencies`}
                            className="text-[11px] text-blue-600 font-semibold hover:underline"
                          >
                            View in Tracker →
                          </Link>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Rejected ({rec.rejection_reason || "PM decision"})
                          </span>
                        )}
                      </td>
                    </tr>

                    {/* Expandable Details Drawer */}
                    {isExpanded && (
                      <tr className="bg-slate-50/80">
                        <td colSpan={7} className="p-5 border-t border-b border-slate-100">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                            {/* Column 1: Why & Conditions */}
                            <div className="space-y-3">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                  Why Identified
                                </span>
                                <p className="text-xs text-slate-800 mt-1 leading-relaxed">
                                  {rec.why}
                                </p>
                              </div>
                              {rec.conditions && (
                                <div>
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                    Assumptions & Conditions
                                  </span>
                                  <p className="text-xs text-slate-600 mt-0.5 italic">
                                    {rec.conditions}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Column 2: Evidence & Source */}
                            <div className="space-y-3">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                  Supporting Evidence
                                </span>
                                <ul className="mt-1 space-y-1">
                                  {rec.evidence.map((ev, i) => (
                                    <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                                      <span>{ev}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                  Source Origin
                                </span>
                                <span className="text-xs font-semibold text-slate-800">
                                  {rec.source}
                                </span>
                              </div>
                            </div>

                            {/* Column 3: Classification & Confidence Factors */}
                            <div className="space-y-3">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                  Classification
                                </span>
                                <div className="mt-1">
                                  <ClassificationBadge classification={rec.classification} />
                                </div>
                              </div>
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                                  Confidence Factors
                                </span>
                                <div className="mt-1 flex flex-wrap gap-1">
                                  {(rec.confidence_factors || ["AI Semantic Analysis"]).map((factor, i) => (
                                    <span
                                      key={i}
                                      className="text-[10px] px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-medium"
                                    >
                                      {factor}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={Boolean(rejectModalId)}
        onClose={() => setRejectModalId(null)}
        title="Reject Dependency Recommendation"
        description="Please specify why this dependency is not applicable. This feedback will be recorded in historical intelligence."
        footer={
          <>
            <button
              type="button"
              onClick={() => setRejectModalId(null)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSingleReject}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
            >
              Confirm Rejection
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block text-xs font-bold text-slate-700">
            Rejection Reason
          </label>
          <select
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
          >
            <option value="Existing capability/system already exists">
              Existing capability/system already exists
            </option>
            <option value="Not applicable to this phase">
              Not applicable to this phase
            </option>
            <option value="AI misunderstood requirement">
              AI misunderstood requirement
            </option>
            <option value="Dependency handled by another team">
              Dependency handled by another team
            </option>
            <option value="False positive">False positive</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </Modal>

      {/* Bulk Decision Confirmation Summary Modal */}
      <Modal
        isOpen={bulkConfirmModalOpen}
        onClose={() => setBulkConfirmModalOpen(false)}
        title="Confirm Bulk Dependencies"
        footer={
          <>
            <button
              type="button"
              onClick={() => setBulkConfirmModalOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleBulkConfirmSelected}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            >
              Confirm {selectedIds.length} Work Items
            </button>
          </>
        }
      >
        <div className="space-y-3 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">
            You are about to confirm {selectedIds.length} dependencies.
          </p>
          <p>
            This will convert them into active tracker work items assigned to your initiative. Ownership will initially be set to <strong>Unassigned</strong>, and you can assign named owners at any time.
          </p>
        </div>
      </Modal>

      {/* Manual Dependency Creation Modal */}
      <Modal
        isOpen={manualDepModalOpen}
        onClose={() => setManualDepModalOpen(false)}
        title="Add Manual Dependency"
        description="If AI initially missed a team or capability, enter it manually. This decision is stored as historical intelligence."
        footer={
          <>
            <button
              type="button"
              onClick={() => setManualDepModalOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddManualDependency}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            >
              Create Dependency
            </button>
          </>
        }
      >
        <form onSubmit={handleAddManualDependency} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Team Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Salesforce & CRM Engineering"
              value={manualTeamName}
              onChange={(e) => setManualTeamName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Category
            </label>
            <select
              value={manualCategory}
              onChange={(e) => setManualCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-600 focus:outline-none"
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
              Dependency Type <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g., CRM Agent Workflow Sync"
              value={manualType}
              onChange={(e) => setManualType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Why was this dependency identified?
            </label>
            <textarea
              rows={3}
              placeholder="Provide reason or context for this dependency..."
              value={manualWhy}
              onChange={(e) => setManualWhy(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
