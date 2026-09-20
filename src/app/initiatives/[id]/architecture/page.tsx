"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  UploadCloud,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Layers,
  Database,
  Shield,
  Server,
  Network,
  ArrowRight,
  FileText,
} from "lucide-react";
import { ConfidenceBadge } from "@/components/ui/badge";

export default function ArchitecturePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [files, setFiles] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("customer_auth_modernization_v2_arch.png");
  const [activeAnalysis, setActiveAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/initiatives/${id}/architecture`);
        if (res.ok) {
          const data = await res.json();
          setFiles(data);
          if (data.length > 0) {
            setActiveAnalysis(data[0]);
          }
        }
      } catch (e) {
        console.error("Failed to load architecture files", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleUploadAndAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      const res = await fetch(`/api/initiatives/${id}/architecture`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: selectedFileName,
          fileType: selectedFileName.endsWith(".pdf") ? "application/pdf" : "image/png",
          fileSize: 245000,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setActiveAnalysis(data.architectureFile);
        setFiles((prev) => [data.architectureFile, ...prev]);
      }
    } catch (e) {
      console.error("Failed to analyze architecture", e);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Nav */}
      <div>
        <Link
          href={`/initiatives/${id}/dashboard`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Initiative Dashboard</span>
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">
          <UploadCloud className="w-4 h-4" />
          Step 4: Architecture Document & Diagram Analysis
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Upload Architecture Diagrams or PDFs
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Upload system architecture diagrams or specifications (PNG, JPG, SVG, or PDF). The AI interprets architectural components, databases, and APIs to sharpen confidence and uncover previously hidden dependencies.
        </p>
      </div>

      {/* Upload Box & Preset Selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          Upload Artifact
        </h2>

        <form onSubmit={handleUploadAndAnalyze} className="space-y-4">
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center hover:border-blue-400 transition-colors bg-slate-50/50">
            <UploadCloud className="w-8 h-8 text-blue-500 mx-auto mb-2" />
            <div className="text-xs font-semibold text-slate-800">
              Drag and drop architecture file, or select a sample artifact:
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Supports Architecture PNGs, SVGs, and Enterprise Solution Brief PDFs (up to 25MB)
            </p>

            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedFileName("customer_auth_modernization_v2_arch.png")}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  selectedFileName === "customer_auth_modernization_v2_arch.png"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                🖼️ Auth Arch Diagram (PNG)
              </button>
              <button
                type="button"
                onClick={() => setSelectedFileName("insurance_policy_ledger_sync_architecture.pdf")}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  selectedFileName === "insurance_policy_ledger_sync_architecture.pdf"
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                📄 Insurance Solution Brief (PDF)
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-500">
              Selected: <strong>{selectedFileName}</strong>
            </span>

            <button
              type="submit"
              disabled={isUploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isUploading ? "Analyzing Diagram..." : "Run 2-Stage Analysis"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Two-Stage Analysis Results */}
      {activeAnalysis && (
        <div className="space-y-5 animate-fade-in">
          {/* Stage 1: Architecture Insights */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-blue-50 text-blue-700 border border-blue-200">
                Stage 1
              </span>
              <h2 className="text-sm font-bold text-slate-900">
                Architecture Extraction Insights ({activeAnalysis.filename})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Components & Systems */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-700 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                  <Server className="w-3.5 h-3.5 text-blue-600" />
                  <span>Components & Systems Detected</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(activeAnalysis.stage1_insights?.components || []).map((comp: string, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-800 text-[11px]"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Data Stores */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-700 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Databases & Caches</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(activeAnalysis.stage1_insights?.data_stores || []).map((dbItem: string, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-800 text-[11px]"
                    >
                      {dbItem}
                    </span>
                  ))}
                </div>
              </div>

              {/* APIs & Interfaces */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-700 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                  <Network className="w-3.5 h-3.5 text-purple-600" />
                  <span>APIs & Integration Contracts</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(activeAnalysis.stage1_insights?.apis || []).map((api: string, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded bg-white border border-slate-200 font-mono text-[10px] text-slate-800"
                    >
                      {api}
                    </span>
                  ))}
                </div>
              </div>

              {/* Security & Cloud */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="font-bold text-slate-700 flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                  <Shield className="w-3.5 h-3.5 text-amber-600" />
                  <span>Security & Cloud Controls</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(activeAnalysis.stage1_insights?.security || []).map((sec: string, i: number) => (
                    <span
                      key={i}
                      className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-800 text-[11px]"
                    >
                      {sec}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Stage 2: Dependency Impact Diff */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Stage 2
              </span>
              <h2 className="text-sm font-bold text-slate-900">
                Dependency Impact & Evidence Synthesis
              </h2>
            </div>

            <div className="space-y-3 text-xs">
              {/* Strengthened dependencies */}
              {activeAnalysis.stage2_impact?.strengthened?.length > 0 && (
                <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200">
                  <span className="font-bold text-emerald-900 block mb-1">
                    Strengthened Dependencies
                  </span>
                  {activeAnalysis.stage2_impact.strengthened.map((s: any, i: number) => (
                    <div key={i} className="text-emerald-950 flex items-start gap-2 mt-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>{s.team}</strong>: Confidence elevated from {s.from} to{" "}
                        <strong>{s.to}</strong>. {s.why}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* New dependencies uncovered */}
              {activeAnalysis.stage2_impact?.new_dependencies?.length > 0 && (
                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200">
                  <span className="font-bold text-blue-900 block mb-1">
                    Newly Uncovered Dependencies
                  </span>
                  {activeAnalysis.stage2_impact.new_dependencies.map((n: any, i: number) => (
                    <div key={i} className="text-blue-950 flex items-start gap-2 mt-1">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600 mt-0.5 shrink-0" />
                      <span>
                        <strong>{n.team}</strong> (
                        <ConfidenceBadge confidence={n.confidence} />
                        ): {n.why}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Analysis version created with full architecture evidence.
              </span>
              <Link
                href={`/initiatives/${id}/recommendations`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <span>Review Updated Recommendations</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
