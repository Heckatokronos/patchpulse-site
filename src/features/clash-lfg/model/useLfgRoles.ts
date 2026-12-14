"use client";

import { useState } from "react";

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

export function useLfgRoles() {
  const [roles, setRoles] = useState<LfgRole[]>(INITIAL_ROLES);

  function toggleRole(code: string) {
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
  }

  function leaveRoster() {
    setRoles((prev) => prev.map((r) => (r.user === SELF_MARKER ? { ...r, user: null } : r)));
  }

  const filledCount = roles.filter((r) => r.user !== null).length;

  return { roles, filledCount, toggleRole, leaveRoster };
}
