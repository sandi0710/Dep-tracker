"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ClarificationQuestion } from "@/lib/types";
import {
  HelpCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  AlertCircle,
  MessageSquare,
  CornerDownRight,
} from "lucide-react";

export default function ClarificationsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [questions, setQuestions] = useState<ClarificationQuestion[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [customTexts, setCustomTexts] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reassessmentNotice, setReassessmentNotice] = useState<string | null>(null);

  useEffect(() => {
    async function loadQuestions() {
      try {
        const res = await fetch(`/api/initiatives/${id}/clarifications`);
        if (res.ok) {
          const qs = await res.json();
          setQuestions(qs);
          const prefilled: Record<string, string> = {};
          qs.forEach((q: ClarificationQuestion) => {
            if (q.answer) prefilled[q.id] = q.answer;
          });
          setSelectedAnswers(prefilled);
        }
      } catch (e) {
        console.error("Failed to load clarifications", e);
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [id]);

  const handleSelectOption = async (qId: string, optionValue: string) => {
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionValue }));
    setIsSubmitting(true);
    setReassessmentNotice(null);

    try {
      const res = await fetch(`/api/initiatives/${id}/clarifications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId: qId,
          answer: optionValue,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Update questions list state
        setQuestions((prev) =>
          prev.map((q) => (q.id === qId ? { ...q, answer: optionValue, resolved: true } : q))
        );

        if (optionValue.toLowerCase().includes("not sure")) {
          setReassessmentNotice(
            "Recorded 'Not sure'. The potential dependency has been preserved with lowered confidence to prevent blocking your progress."
          );
        } else if (data.changes && data.changes.length > 0) {
          setReassessmentNotice(
            `Reassessed dependencies: Confidence for ${data.changes[0].team} was adjusted based on your answer.`
          );
        } else {
          setReassessmentNotice("Answer recorded and factored into dependency model.");
        }
      }
    } catch (e) {
      console.error("Error updating clarification answer", e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const allAnswered = questions.length > 0 && questions.every((q) => selectedAnswers[q.id] || q.answer);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
          <HelpCircle className="w-4 h-4" />
          Step 3: Targeted Clarifications
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Clarify Ambiguous Requirements
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-xl">
          The AI asks questions only when your answer will materially change dependency recommendations. If you do not know an answer, simply choose <strong>"Not sure"</strong>—the engine will preserve the potential dependency and record the uncertainty without blocking your delivery.
        </p>
      </div>

      {reassessmentNotice && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 flex items-start gap-2.5 animate-fade-in shadow-sm">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
          <div>{reassessmentNotice}</div>
        </div>
      )}

      {/* Clarification Questions List */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const currentAns = selectedAnswers[q.id] || q.answer || "";
          const isResolved = Boolean(currentAns);

          return (
            <div
              key={q.id}
              className={`bg-white rounded-xl border p-5 shadow-sm transition-all ${
                isResolved ? "border-slate-200" : "border-blue-300 ring-1 ring-blue-100"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {q.question}
                    </h3>
                    {q.uncertainty_notes && (
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                        <CornerDownRight className="w-3 h-3 text-slate-400" />
                        <span>{q.uncertainty_notes}</span>
                      </p>
                    )}
                  </div>
                </div>

                {isResolved && (
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    Answered
                  </span>
                )}
              </div>

              {/* Options */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                {(q.options || ["Yes", "No", "Not sure"]).map((option) => {
                  const isSelected = currentAns === option;
                  const isNotSure = option.toLowerCase() === "not sure";

                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleSelectOption(q.id, option)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all text-left ${
                        isSelected
                          ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                          : isNotSure
                          ? "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                          : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sufficient Information Notice & Proceed CTA */}
      <div className="bg-slate-900 text-white rounded-xl p-6 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-sky-400 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            AI Reasoning Status
          </div>
          <p className="text-sm font-semibold mt-1">
            {allAnswered
              ? "“I have enough information to identify the likely dependencies.”"
              : "You can answer remaining questions or proceed with current signals."}
          </p>
          <p className="text-xs text-slate-300 mt-0.5">
            The engine has synthesized domain heuristics, enterprise rules, and your answers.
          </p>
        </div>

        <Link
          href={`/initiatives/${id}/recommendations`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-md transition-all shrink-0 hover:scale-[1.02]"
        >
          <span>View Proposed Dependencies</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
