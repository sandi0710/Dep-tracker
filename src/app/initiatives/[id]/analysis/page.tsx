"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  Loader2,
  ArrowRight,
  Shield,
  Layers,
  Database,
  Building,
  HelpCircle,
  FileCheck,
} from "lucide-react";

interface StepIndicator {
  id: number;
  label: string;
  description: string;
  status: "pending" | "running" | "completed";
}

export default function AnalysisProgressPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [initiative, setInitiative] = useState<any>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const steps: StepIndicator[] = [
    {
      id: 1,
      label: "Understanding Problem",
      description: "Extracting initiative intent, core features, and architectural scope.",
      status: currentStepIndex > 0 ? "completed" : currentStepIndex === 0 ? "running" : "pending",
    },
    {
      id: 2,
      label: "Identifying Business Domain",
      description: "Classifying Line of Business, business capability, and internal vs customer impact.",
      status: currentStepIndex > 1 ? "completed" : currentStepIndex === 1 ? "running" : "pending",
    },
    {
      id: 3,
      label: "Assessing Architecture Needs",
      description: "Evaluating technical implications, API contracts, and integration protocols.",
      status: currentStepIndex > 2 ? "completed" : currentStepIndex === 2 ? "running" : "pending",
    },
    {
      id: 4,
      label: "Identifying Systems & Data Stores",
      description: "Checking database requirements, caching layers, and external service touches.",
      status: currentStepIndex > 3 ? "completed" : currentStepIndex === 3 ? "running" : "pending",
    },
    {
      id: 5,
      label: "Analyzing Potential Dependencies",
      description: "Evaluating cross-functional teams, historical patterns, and evidence weighting.",
      status: currentStepIndex > 4 ? "completed" : currentStepIndex === 4 ? "running" : "pending",
    },
    {
      id: 6,
      label: "Checking Enterprise Knowledge Base",
      description: "Cross-referencing active enterprise teams, triggers, and governed enterprise rules.",
      status: currentStepIndex > 5 ? "completed" : currentStepIndex === 5 ? "running" : "pending",
    },
  ];

  // 1. Fetch initiative metadata
  useEffect(() => {
    async function loadInitiative() {
      try {
        const res = await fetch(`/api/initiatives/${id}`);
        if (!res.ok) throw new Error("Initiative not found");
        const data = await res.json();
        setInitiative(data.initiative);
      } catch (e: any) {
        setError(e.message);
      }
    }
    loadInitiative();
  }, [id]);

  // 2. Trigger analysis and animate progressive indicators
  useEffect(() => {
    async function executeAnalysis() {
      try {
        // Step progression animation
        for (let i = 0; i < 6; i++) {
          setCurrentStepIndex(i);
          await new Promise((r) => setTimeout(r, 600));
        }

        const res = await fetch(`/api/initiatives/${id}/analyze`, {
          method: "POST",
        });
        if (!res.ok) throw new Error("Analysis failed");
        const data = await res.json();

        setAnalysisResult(data);
        setCurrentStepIndex(6);
        setIsCompleted(true);
      } catch (err: any) {
        setError(err.message || "Analysis could not be completed");
      }
    }

    if (id) {
      executeAnalysis();
    }
  }, [id]);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4 animate-spin text-blue-600" />
          Step 2: Progressive AI Analysis
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          {initiative ? initiative.name : "Analyzing Initiative..."}
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-xl">
          The engine is systematically scanning your problem statement against 16 enterprise teams, 5 governed rules, and historical patterns.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
          {error}
        </div>
      )}

      {/* Progressive Step Indicators */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Analysis Execution Stages
        </h2>

        <div className="space-y-3">
          {steps.map((step) => {
            const isDone = step.status === "completed";
            const isRun = step.status === "running";

            return (
              <div
                key={step.id}
                className={`flex items-start gap-3.5 p-3 rounded-lg border transition-all ${
                  isDone
                    ? "bg-emerald-50/50 border-emerald-200 text-slate-900"
                    : isRun
                    ? "bg-blue-50/50 border-blue-200 text-blue-900 shadow-sm"
                    : "bg-slate-50 border-slate-100 text-slate-400"
                }`}
              >
                <div className="mt-0.5">
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  ) : isRun ? (
                    <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-300 flex items-center justify-center text-[10px] text-slate-400">
                      {step.id}
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="text-xs font-semibold flex items-center justify-between">
                    <span>
                      {step.id}. {step.label}
                    </span>
                    {isDone && (
                      <span className="text-[10px] text-emerald-700 font-medium">
                        Completed
                      </span>
                    )}
                    {isRun && (
                      <span className="text-[10px] text-blue-700 font-medium animate-pulse">
                        Evaluating...
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Completion Summary Card */}
      {isCompleted && analysisResult && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-md space-y-5 animate-fade-in">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-700 tracking-wider bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Analysis Complete
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-1">
                Domain Classification & Initial Signals
              </h3>
            </div>
            <div className="text-right">
              <span className="text-xl font-extrabold text-blue-600">
                {analysisResult.recommendations?.length || 0}
              </span>
              <span className="text-xs text-slate-500 block">
                Potential Dependencies
              </span>
            </div>
          </div>

          {/* Engine Mode Banner */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs flex items-center gap-2 text-slate-600">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              <strong>Engine Mode:</strong> {analysisResult.engineMessage}
            </span>
          </div>

          {/* Domain Breakdown Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Line of Business
              </span>
              <span className="text-xs font-bold text-slate-900">
                {analysisResult.domain?.lob || "Consumer Banking"}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Capability
              </span>
              <span className="text-xs font-bold text-slate-900">
                {analysisResult.domain?.capability || "Identity Services"}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                Initiative Type
              </span>
              <span className="text-xs font-bold text-slate-900">
                {analysisResult.domain?.initiative_type || "Modernization"}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                User Impact
              </span>
              <span className="text-xs font-bold text-slate-900">
                {analysisResult.domain?.customer_internal_impact || "Customer-facing"}
              </span>
            </div>
          </div>

          {/* Next Steps CTA */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
            <span className="text-xs text-slate-500">
              {analysisResult.clarificationQuestions?.length > 0
                ? `${analysisResult.clarificationQuestions.length} clarification questions available to sharpen confidence.`
                : "Ready for dependency validation."}
            </span>

            <div className="flex items-center gap-3">
              {analysisResult.clarificationQuestions?.length > 0 ? (
                <Link
                  href={`/initiatives/${id}/clarifications`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>Answer Clarifications</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <Link
                  href={`/initiatives/${id}/recommendations`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all"
                >
                  <FileCheck className="w-3.5 h-3.5" />
                  <span>View Recommendations</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
