"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

export const SELF_MARKER = "__SELF__";

export interface LfgRole {
  code: string;
  label: string;
  user: string | null;
}

const INITIAL_ROLES: LfgRole[] = [
  { code: "top", label: "🛡️ Top", user: "@AevaStyleLol" },
  { code: "jgl", label: "🌲 Jungle", user: "@NidaleeMain" },
  { code: "mid", label: "⚡ Mid", user: null },
  { code: "bot", label: "🏹 Bot", user: "@JinxEnjoyer" },
  { code: "sup", label: "✨ Support", user: null },
];

interface ClashLfgContextValue {
  roles: LfgRole[];
  filledCount: number;
  toggleRole: (code: string) => void;
  leaveRoster: () => void;
}

const ClashLfgContext = createContext<ClashLfgContextValue | null>(null);

function useLocalLfgState(): ClashLfgContextValue {
  const [roles, setRoles] = useState<LfgRole[]>(INITIAL_ROLES);

  const toggleRole = useCallback((code: string) => {
    setRoles((prev) => {
      const target = prev.find((r) => r.code === code);
      if (!target) return prev;
      if (target.user === SELF_MARKER) {
        return prev.map((r) => (r.code === code ? { ...r, user: null } : r));
      }
      if (target.user === null) {
        return prev.map((r) => {
          if (r.code === code) return { ...r, user: SELF_MARKER };
          if (r.user === SELF_MARKER) return { ...r, user: null };
          return r;
        });
      }
      return prev;
    });
  }, []);

  const leaveRoster = useCallback(() => {
    setRoles((prev) => prev.map((r) => (r.user === SELF_MARKER ? { ...r, user: null } : r)));
  }, []);

  const filledCount = useMemo(() => roles.filter((r) => r.user !== null).length, [roles]);

  return useMemo(
    () => ({ roles, filledCount, toggleRole, leaveRoster }),
    [roles, filledCount, toggleRole, leaveRoster],
  );
}

export function ClashLfgProvider({ children }: { children: React.ReactNode }) {
  const value = useLocalLfgState();
  return <ClashLfgContext.Provider value={value}>{children}</ClashLfgContext.Provider>;
}

export function useLfgRoles(): ClashLfgContextValue {
  const ctx = useContext(ClashLfgContext);
  if (!ctx) {
    throw new Error("useLfgRoles must be used inside ClashLfgProvider");
  }
  return ctx;
}
