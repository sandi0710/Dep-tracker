import React from "react";
import { ConfidenceLevel, DependencyStatus, RiskLevel, PriorityLevel, Classification } from "@/lib/types";

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "success" | "warning" | "danger" | "info" | "purple";
}

export function Badge({ children, className = "", variant = "default" }: BadgeProps) {
  const variantStyles = {
    default: "bg-slate-100 text-slate-700 border-slate-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200",
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: ConfidenceLevel }) {
  if (confidence === "High") {
    return (
      <Badge variant="success" className="gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        High Confidence
      </Badge>
    );
  }
  if (confidence === "Medium") {
    return (
      <Badge variant="warning" className="gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Medium Confidence
      </Badge>
    );
  }
  return (
    <Badge variant="purple" className="gap-1">
      <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
      Potential
    </Badge>
  );
}

export function StatusBadge({ status }: { status: DependencyStatus }) {
  switch (status) {
    case "Completed":
      return <Badge variant="success">Completed</Badge>;
    case "In Progress":
      return <Badge variant="info">In Progress</Badge>;
    case "Waiting on Team":
      return <Badge variant="warning">Waiting on Team</Badge>;
    case "Blocked":
      return <Badge variant="danger" className="font-bold">Blocked</Badge>;
    case "At Risk":
      return <Badge variant="danger">At Risk</Badge>;
    case "Not Started":
    default:
      return <Badge variant="default">Not Started</Badge>;
  }
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  switch (risk) {
    case "Critical":
      return <Badge variant="danger">Critical Risk</Badge>;
    case "High":
      return <Badge variant="warning">High Risk</Badge>;
    case "Medium":
      return <Badge variant="default">Medium Risk</Badge>;
    case "Low":
    default:
      return <Badge variant="success">Low Risk</Badge>;
  }
}

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  switch (priority) {
    case "Critical":
      return <Badge variant="danger">P0 - Critical</Badge>;
    case "High":
      return <Badge variant="warning">P1 - High</Badge>;
    case "Medium":
      return <Badge variant="info">P2 - Medium</Badge>;
    case "Low":
    default:
      return <Badge variant="default">P3 - Low</Badge>;
  }
}

export function ClassificationBadge({ classification }: { classification: Classification }) {
  switch (classification) {
    case "Known / Direct":
      return <Badge variant="success">Known / Direct</Badge>;
    case "Inferred":
      return <Badge variant="info">Inferred</Badge>;
    case "Potential":
    default:
      return <Badge variant="purple">Potential</Badge>;
  }
}
