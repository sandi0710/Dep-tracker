"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRole } from "@/components/role-context";
import { AppNotification, NotificationType } from "@/lib/types";
import {
  Bell,
  AlertTriangle,
  Clock,
  Sparkles,
  BookOpen,
  Info,
  CheckCircle2,
  Filter,
} from "lucide-react";

export default function NotificationsPage() {
  const { currentRole, setUnreadNotificationsCount } = useRole();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [filterType, setFilterType] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const res = await fetch(`/api/notifications?role=${currentRole}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        const unread = data.filter((n: any) => !n.is_read).length;
        setUnreadNotificationsCount(unread);
      }
    } catch (e) {
      console.error("Failed to load notifications", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [currentRole]);

  const handleMarkAsRead = async (notifId: string) => {
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: notifId }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
        );
        setUnreadNotificationsCount((prev) => Math.max(0, prev - 1));
      }
    } catch (e) {
      console.error("Failed to mark notification as read", e);
    }
  };

  const filtered = notifications.filter((n) => {
    if (filterType === "all") return true;
    if (filterType === "unread") return !n.is_read;
    return n.type === filterType;
  });

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case "blocker":
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case "warning":
        return <Clock className="w-4 h-4 text-amber-600" />;
      case "ai_insight":
        return <Sparkles className="w-4 h-4 text-sky-500" />;
      case "kb_impact":
        return <BookOpen className="w-4 h-4 text-purple-600" />;
      default:
        return <Info className="w-4 h-4 text-blue-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider mb-1">
              <Bell className="w-4 h-4" />
              In-App Notification Center
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
            <p className="text-xs text-slate-500 mt-1">
              Real-time delivery alerts, blocker escalations, and AI intelligence signals tailored to your role.
            </p>
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="py-1.5 px-3 text-xs rounded-lg border border-slate-200 bg-white text-slate-700"
            >
              <option value="all">All Notifications</option>
              <option value="unread">Unread Only</option>
              <option value="blocker">Blockers</option>
              <option value="warning">Warnings</option>
              <option value="ai_insight">AI Insights</option>
              <option value="kb_impact">Knowledge Base Updates</option>
            </select>
          </div>
        </div>
      </div>

      {/* Notifications Feed */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-400 text-xs">
            No notifications found.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                !n.is_read
                  ? "bg-white border-blue-200 shadow-xs ring-1 ring-blue-50"
                  : "bg-slate-50/70 border-slate-200 text-slate-600"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-white border border-slate-200 shadow-2xs mt-0.5">
                  {getIcon(n.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-slate-900">{n.title}</h3>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-blue-600" />
                    )}
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(n.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {n.message}
                  </p>

                  {/* Deep link if attached to initiative */}
                  {n.initiative_id && (
                    <div className="mt-2 flex items-center gap-3 text-[11px]">
                      <Link
                        href={`/initiatives/${n.initiative_id}/dashboard`}
                        className="text-blue-600 font-semibold hover:underline"
                      >
                        View Initiative →
                      </Link>
                      {n.dependency_id && (
                        <Link
                          href={`/initiatives/${n.initiative_id}/dependencies/${n.dependency_id}`}
                          className="text-slate-500 hover:text-slate-900 font-medium"
                        >
                          View Dependency Work Item →
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {!n.is_read && (
                <button
                  type="button"
                  onClick={() => handleMarkAsRead(n.id)}
                  className="text-[11px] font-semibold text-slate-400 hover:text-blue-600 whitespace-nowrap"
                >
                  Mark as read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
