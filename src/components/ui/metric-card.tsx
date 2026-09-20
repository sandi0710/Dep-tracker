import React from "react";
import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  variant?: "default" | "danger" | "warning" | "success" | "info";
  onClick?: () => void;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  variant = "default",
  onClick,
}: MetricCardProps) {
  const variantColor = {
    default: "text-slate-900 bg-slate-100 text-slate-600",
    danger: "text-rose-600 bg-rose-50 text-rose-600 border-rose-200",
    warning: "text-amber-600 bg-amber-50 text-amber-600 border-amber-200",
    success: "text-emerald-600 bg-emerald-50 text-emerald-600 border-emerald-200",
    info: "text-blue-600 bg-blue-50 text-blue-600 border-blue-200",
  }[variant];

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl p-5 border border-slate-200 shadow-sm transition-all ${
        onClick ? "cursor-pointer hover:border-slate-300 hover:shadow-md" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
          {title}
        </span>
        <div className={`p-2 rounded-lg ${variantColor}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold text-slate-900">{value}</span>
        {subtitle && <span className="text-xs text-slate-500">{subtitle}</span>}
      </div>
    </div>
  );
}
