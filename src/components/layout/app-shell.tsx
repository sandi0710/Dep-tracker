"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRole } from "../role-context";
import {
  Layers,
  FolderGit2,
  ListTodo,
  Bell,
  Search,
  BookOpen,
  Scale,
  AlertCircle,
  History,
  ShieldCheck,
  UserCheck,
  PlusCircle,
  ChevronDown,
} from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { currentRole, currentUser, switchRole, unreadNotificationsCount } = useRole();

  const getNavItems = () => {
    switch (currentRole) {
      case "product_manager":
        return [
          { label: "My Initiatives", href: "/", icon: FolderGit2 },
          { label: "Dependency Tracker", href: "/initiatives/init-1/dependencies", icon: ListTodo },
          { label: "Notifications", href: "/notifications", icon: Bell, badge: unreadNotificationsCount },
          { label: "Enterprise Search", href: "/search", icon: Search },
        ];
      case "dependency_owner":
        return [
          { label: "My Dependencies", href: "/my-dependencies", icon: ListTodo },
          { label: "Notifications", href: "/notifications", icon: Bell, badge: unreadNotificationsCount },
          { label: "Enterprise Search", href: "/search", icon: Search },
        ];
      case "admin":
        return [
          { label: "Executive Dashboard", href: "/", icon: Layers },
          { label: "Enterprise Knowledge Base", href: "/admin/knowledge-base", icon: BookOpen },
          { label: "Governance Queue", href: "/admin/governance", icon: Scale },
          { label: "Knowledge Gaps", href: "/admin/knowledge-gaps", icon: AlertCircle },
          { label: "Audit History", href: "/admin/audit", icon: History },
          { label: "Enterprise Search", href: "/search", icon: Search },
        ];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-lg shadow-sm">
              <Layers className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 tracking-tight text-base">
                  Dependency Intelligence
                </span>
                <span className="text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  V1 Enterprise
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Find dependencies before they become blockers
              </p>
            </div>
          </Link>
        </div>

        {/* Global Search Shortcut & Actions */}
        <div className="flex items-center gap-3">
          <Link
            href="/search"
            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-500 hover:border-slate-300 hover:text-slate-700 transition-colors w-64"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span>Search initiatives, teams, rules...</span>
            <kbd className="ml-auto text-[10px] font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-400">
              /
            </kbd>
          </Link>

          {/* New Initiative Button (PM Only) */}
          {currentRole === "product_manager" && (
            <Link
              href="/initiatives/new"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Initiative</span>
            </Link>
          )}

          {/* Notifications Bell */}
          <Link
            href="/notifications"
            className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
            )}
          </Link>

          {/* Role Selector / Demo Switcher */}
          <div className="flex items-center pl-2 border-l border-slate-200">
            <div className="relative group">
              <button
                type="button"
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="Switch Role"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover border border-slate-200"
                />
                <div className="text-left hidden lg:block">
                  <div className="text-xs font-semibold text-slate-900 leading-tight">
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] text-slate-500 capitalize">
                    {currentRole.replace("_", " ")}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Role Switcher Menu */}
              <div className="absolute right-0 mt-1 w-56 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 hidden group-hover:block hover:block z-50">
                <div className="px-2 py-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Switch Demo Role
                </div>
                <button
                  onClick={() => switchRole("product_manager")}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                    currentRole === "product_manager"
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <UserCheck className="w-4 h-4 text-blue-600" />
                  <div>
                    <div>Product Manager</div>
                    <div className="text-[10px] text-slate-400 font-normal">Sarah Jenkins</div>
                  </div>
                </button>
                <button
                  onClick={() => switchRole("dependency_owner")}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                    currentRole === "dependency_owner"
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <ListTodo className="w-4 h-4 text-amber-600" />
                  <div>
                    <div>Dependency Owner</div>
                    <div className="text-[10px] text-slate-400 font-normal">Alex Rivera</div>
                  </div>
                </button>
                <button
                  onClick={() => switchRole("admin")}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                    currentRole === "admin"
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <div>
                    <div>Admin / Governance</div>
                    <div className="text-[10px] text-slate-400 font-normal">Marcus Vance</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main App Layout: Sidebar + Content */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-60 bg-white border-r border-slate-200 p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5 hidden md:block">
            {currentRole === "product_manager"
              ? "Product Management"
              : currentRole === "dependency_owner"
              ? "Dependency Tracking"
              : "Enterprise Governance"}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-sky-400" : "text-slate-400"}`} />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`ml-auto text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isActive ? "bg-rose-500 text-white" : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </aside>

        {/* Content View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
