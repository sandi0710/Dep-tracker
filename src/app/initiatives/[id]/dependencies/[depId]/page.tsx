"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useRole } from "@/components/role-context";
import { Dependency, DependencyStatus, RiskLevel, PriorityLevel, ProposedChanges } from "@/lib/types";
import {
  StatusBadge,
  RiskBadge,
  PriorityBadge,
  ConfidenceBadge,
} from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import {
  ArrowLeft,
  Calendar,
  Clock,
  UserCheck,
  AlertTriangle,
  History,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  FileText,
  CornerDownRight,
  Shield,
  Edit,
} from "lucide-react";

export default function DependencyDetailPage() {
  const params = useParams();
  const initiativeId = params.id as string;
  const depId = params.depId as string;
  const { currentRole, currentUser } = useRole();

  const [dependency, setDependency] = useState<Dependency | null>(null);
  const [statusHistory, setStatusHistory] = useState<any[]>([]);
  const [updates, setUpdates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Natural Language Owner Update state
  const [naturalUpdateText, setNaturalUpdateText] = useState("");
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [proposedChanges, setProposedChanges] = useState<ProposedChanges | null>(null);
  const [isConfirmingUpdate, setIsConfirmingUpdate] = useState(false);

  // Quick edit modal
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editStatus, setEditStatus] = useState<DependencyStatus>("Not Started");
  const [editOwner, setEditOwner] = useState("");
  const [editTargetDate, setEditTargetDate] = useState("");
  const [editRisk, setEditRisk] = useState<RiskLevel>("Medium");
  const [editPriority, setEditPriority] = useState<PriorityLevel>("Medium");
  const [editNotes, setEditNotes] = useState("");
  const [editBlockedReason, setEditBlockedReason] = useState("");

  const loadData = async () => {
    try {
      const res = await fetch(`/api/dependencies/${depId}`);
      if (res.ok) {
        const d = await res.json();
        setDependency(d.dependency);
        setStatusHistory(d.statusHistory || []);
        setUpdates(d.updates || []);

        if (d.dependency) {
          setEditStatus(d.dependency.status);
          setEditOwner(d.dependency.owner_name);
          setEditTargetDate(d.dependency.target_date || "");
          setEditRisk(d.dependency.risk);
          setEditPriority(d.dependency.priority);
          setEditNotes(d.dependency.notes || "");
          setEditBlockedReason(d.dependency.blocked_reason || "");
        }
      }
    } catch (e) {
      console.error("Failed to load dependency details", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [depId]);

  // Submit Natural Language Update for AI Interpretation
  const handleInterpretUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!naturalUpdateText.trim()) return;

    setIsInterpreting(true);
    try {
      const res = await fetch(`/api/dependencies/${depId}/owner-update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "interpret",
          rawText: naturalUpdateText.trim(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProposedChanges(data.proposedChanges);
      }
    } catch (e) {
      console.error("Failed to interpret update", e);
    } finally {
      setIsInterpreting(false);
    }
  };

  // Confirm proposed structured changes
  const handleConfirmProposedChanges = async () => {
    if (!proposedChanges) return;

    setIsConfirmingUpdate(true);
    try {
      const res = await fetch(`/api/dependencies/${depId}/owner-update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm",
          rawText: naturalUpdateText,
          proposedChanges,
          actorName: currentUser.name,
          actorRole: currentRole,
        }),
      });

      if (res.ok) {
        setProposedChanges(null);
        setNaturalUpdateText("");
        await loadData();
      }
    } catch (e) {
      console.error("Failed to confirm update", e);
    } finally {
      setIsConfirmingUpdate(false);
    }
  };

  const handleSaveEdit = async () => {
    try {
      const res = await fetch(`/api/dependencies/${depId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          updates: {
            status: editStatus,
            owner_name: editOwner,
            target_date: editTargetDate || undefined,
            risk: editRisk,
            priority: editPriority,
            notes: editNotes,
            blocked_reason: editStatus === "Blocked" ? editBlockedReason : null,
          },
          actorName: currentUser.name,
          actorRole: currentRole,
        }),
      });

      if (res.ok) {
        setEditModalOpen(false);
        await loadData();
      }
    } catch (e) {
      console.error("Failed to save edit", e);
    }
  };

  if (!dependency) return null;

  const isBlocked = dependency.status === "Blocked";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Nav Breadcrumb */}
      <div>
        <Link
          href={`/initiatives/${initiativeId}/dependencies`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dependency Tracker</span>
        </Link>
      </div>

      {/* Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-slate-400 font-semibold uppercase tracking-wider">
              <span>{dependency.category}</span>
              <span>•</span>
              <ConfidenceBadge confidence={dependency.confidence} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">{dependency.team_name}</h1>
            <p className="text-sm font-semibold text-slate-700 mt-1">
              {dependency.dependency_type}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Edit Attributes</span>
            </button>
          </div>
        </div>

        {/* Primary Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-5 border-t border-slate-100 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Status</span>
            <div className="mt-1">
              <StatusBadge status={dependency.status} />
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Risk</span>
            <div className="mt-1">
              <RiskBadge risk={dependency.risk} />
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Priority</span>
            <div className="mt-1">
              <PriorityBadge priority={dependency.priority} />
            </div>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Assigned Owner</span>
            <span className="font-semibold text-slate-800 mt-1 block">
              {dependency.owner_name}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Target Date</span>
            <span className="font-semibold text-slate-800 mt-1 block">
              {dependency.target_date ? new Date(dependency.target_date).toLocaleDateString() : "TBD"}
            </span>
          </div>
        </div>
      </div>

      {/* Blocker Alert Box (if blocked) */}
      {isBlocked && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-5 shadow-sm space-y-2">
          <div className="flex items-center gap-2 text-rose-800 font-bold text-xs uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>Delivery Blocker Active</span>
          </div>
          <p className="text-xs text-rose-900 font-medium leading-relaxed">
            {dependency.blocked_reason || "Dependency is currently blocked waiting on an external team or freeze."}
          </p>
          <div className="text-[11px] text-rose-700 flex flex-wrap gap-4 pt-1">
            {dependency.blocking_team_or_dep && (
              <span>Blocking Entity: <strong>{dependency.blocking_team_or_dep}</strong></span>
            )}
            {dependency.expected_resolution_date && (
              <span>Expected Resolution: <strong>{new Date(dependency.expected_resolution_date).toLocaleDateString()}</strong></span>
            )}
            <span>Aging: <strong>{dependency.aging_days} days open</strong></span>
          </div>
        </div>
      )}

      {/* Owner Natural-Language Update Section (Hero Feature) */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-blue-600" />
              Owner Natural-Language Status Update
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-0.5">
              Provide Freeform Progress Update
            </h2>
            <p className="text-xs text-slate-500">
              Type an update in plain English (e.g. <em>"Waiting on API team; they need another two weeks."</em>). The AI will interpret it into structured changes for you to review and confirm.
            </p>
          </div>
        </div>

        {/* Text Input */}
        <form onSubmit={handleInterpretUpdate} className="space-y-3">
          <div className="relative">
            <textarea
              rows={3}
              placeholder="e.g., Waiting on API team for swagger spec; need another two weeks to finish token verification..."
              value={naturalUpdateText}
              onChange={(e) => setNaturalUpdateText(e.target.value)}
              className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:border-blue-600 focus:outline-none pr-24"
            />
            <button
              type="submit"
              disabled={isInterpreting || !naturalUpdateText.trim()}
              className="absolute right-3 bottom-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isInterpreting ? "Interpreting..." : "Interpret"}</span>
            </button>
          </div>
        </form>

        {/* Proposed Changes Preview Box (Requires Human Confirmation) */}
        {proposedChanges && (
          <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-5 space-y-4 animate-fade-in shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span>AI Proposed Structured Changes (Review & Confirm)</span>
              </div>
              <span className="text-[10px] text-slate-500 italic">
                AI proposes; human decides.
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {proposedChanges.status && (
                <div className="p-2.5 bg-white rounded-lg border border-blue-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Proposed Status</span>
                  <div className="mt-1">
                    <StatusBadge status={proposedChanges.status} />
                  </div>
                </div>
              )}
              {proposedChanges.target_date && (
                <div className="p-2.5 bg-white rounded-lg border border-blue-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Proposed Target Date</span>
                  <span className="font-bold text-slate-900 mt-1 block">
                    {new Date(proposedChanges.target_date).toLocaleDateString()}
                  </span>
                </div>
              )}
              {proposedChanges.risk && (
                <div className="p-2.5 bg-white rounded-lg border border-blue-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Proposed Risk</span>
                  <div className="mt-1">
                    <RiskBadge risk={proposedChanges.risk} />
                  </div>
                </div>
              )}
              {proposedChanges.blocker?.blocking_team && (
                <div className="p-2.5 bg-white rounded-lg border border-blue-100">
                  <span className="text-[10px] text-slate-400 block font-semibold">Blocking Entity</span>
                  <span className="font-bold text-rose-700 mt-1 block">
                    {proposedChanges.blocker.blocking_team}
                  </span>
                </div>
              )}
            </div>

            {proposedChanges.ai_insight && (
              <div className="p-3 bg-white rounded-lg border border-blue-100 text-xs text-blue-950 flex items-start gap-2">
                <CornerDownRight className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  <strong>AI Insight:</strong> {proposedChanges.ai_insight}
                </span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-blue-200/60">
              <button
                type="button"
                onClick={() => setProposedChanges(null)}
                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 font-semibold"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleConfirmProposedChanges}
                disabled={isConfirmingUpdate}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isConfirmingUpdate ? "Applying..." : "Confirm Proposed Changes"}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Evidence & Supporting Signals Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-600" />
          <span>Supporting Evidence & Rationale</span>
        </h2>
        <div className="space-y-2">
          {dependency.evidence?.map((ev, idx) => (
            <div
              key={idx}
              className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 flex items-start gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              <span>{ev}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Status History & Audit Trail */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <History className="w-4 h-4 text-slate-600" />
          <span>Status & Activity History</span>
        </h2>

        {statusHistory.length === 0 ? (
          <p className="text-xs text-slate-400 py-2">
            No status transitions recorded yet.
          </p>
        ) : (
          <div className="space-y-3">
            {statusHistory.map((hist) => (
              <div
                key={hist.id}
                className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg text-xs"
              >
                <Clock className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">
                      Status changed from <em>{hist.previous_status}</em> to{" "}
                      <strong>{hist.new_status}</strong>
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(hist.created_at).toLocaleString()}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    By {hist.changed_by} {hist.change_reason ? `— "${hist.change_reason}"` : ""}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Attributes Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Dependency Attributes"
        description="Update status, assigned owner, target date, or risk rating."
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditModalOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveEdit}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
            >
              Save Changes
            </button>
          </>
        }
      >
        <div className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Status</label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as DependencyStatus)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            >
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Waiting on Team">Waiting on Team</option>
              <option value="Blocked">Blocked</option>
              <option value="Completed">Completed</option>
              <option value="At Risk">At Risk</option>
            </select>
          </div>

          {editStatus === "Blocked" && (
            <div>
              <label className="block font-bold text-rose-700 mb-1">
                Blocked Reason <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="Reason for blocker..."
                value={editBlockedReason}
                onChange={(e) => setEditBlockedReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-rose-300 focus:outline-none focus:border-rose-500"
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-slate-700 mb-1">Assigned Owner</label>
            <input
              type="text"
              placeholder="e.g., Alex Rivera (or Unassigned)"
              value={editOwner}
              onChange={(e) => setEditOwner(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Risk Level</label>
              <select
                value={editRisk}
                onChange={(e) => setEditRisk(e.target.value as RiskLevel)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Priority</label>
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as PriorityLevel)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
              >
                <option value="Low">P3 - Low</option>
                <option value="Medium">P2 - Medium</option>
                <option value="High">P1 - High</option>
                <option value="Critical">P0 - Critical</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Target Date</label>
            <input
              type="date"
              value={editTargetDate}
              onChange={(e) => setEditTargetDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Notes / Update Summary</label>
            <textarea
              rows={3}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
