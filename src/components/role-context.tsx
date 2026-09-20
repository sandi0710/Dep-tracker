"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Role, User } from "@/lib/types";

interface RoleContextType {
  currentRole: Role;
  currentUser: User;
  switchRole: (role: Role) => void;
  unreadNotificationsCount: number;
  setUnreadNotificationsCount: React.Dispatch<React.SetStateAction<number>>;
  refreshNotifications: () => Promise<void>;
}

const defaultUsers: Record<Role, User> = {
  product_manager: {
    id: "usr-pm-1",
    name: "Sarah Jenkins",
    email: "sarah.jenkins@enterprise.internal",
    role: "product_manager",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80",
    createdAt: "2026-01-01T00:00:00Z",
  },
  dependency_owner: {
    id: "usr-own-1",
    name: "Alex Rivera",
    email: "alex.rivera@enterprise.internal",
    role: "dependency_owner",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80",
    createdAt: "2026-01-01T00:00:00Z",
  },
  admin: {
    id: "usr-adm-1",
    name: "Marcus Vance",
    email: "marcus.vance@enterprise.internal",
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80",
    createdAt: "2026-01-01T00:00:00Z",
  },
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRole] = useState<Role>("product_manager");
  const [currentUser, setCurrentUser] = useState<User>(defaultUsers.product_manager);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(2);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("dep_intel_role") as Role;
      if (saved && defaultUsers[saved]) {
        setCurrentRole(saved);
        setCurrentUser(defaultUsers[saved]);
      }
    } catch (e) {}
  }, []);

  const refreshNotifications = async () => {
    try {
      const res = await fetch(`/api/notifications?role=${currentRole}`);
      if (res.ok) {
        const notifs = await res.json();
        const unread = notifs.filter((n: any) => !n.is_read).length;
        setUnreadNotificationsCount(unread);
      }
    } catch (e) {}
  };

  useEffect(() => {
    refreshNotifications();
  }, [currentRole]);

  const switchRole = (role: Role) => {
    setCurrentRole(role);
    setCurrentUser(defaultUsers[role]);
    try {
      localStorage.setItem("dep_intel_role", role);
    } catch (e) {}
  };

  return (
    <RoleContext.Provider
      value={{
        currentRole,
        currentUser,
        switchRole,
        unreadNotificationsCount,
        setUnreadNotificationsCount,
        refreshNotifications,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (!context) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return context;
}
