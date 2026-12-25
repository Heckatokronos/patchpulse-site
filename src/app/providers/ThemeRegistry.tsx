"use client";

import React, { useEffect } from "react";
import { LocaleProvider, type Dictionary, type Locale } from "@/shared/lib/i18n";
import {
  MaterialYouProvider,
  type ResolvedThemeSurface,
  type ThemePrefs,
} from "@/shared/lib/theme";

interface ThemeRegistryProps {
  initialLocale: Locale;
  initialDictionary: Dictionary;
  initialThemePrefs: ThemePrefs;
  initialPlatformSurface: ResolvedThemeSurface;
  children: React.ReactNode;
}

const ALLOW_COPY_SELECTOR =
  'a[href], [data-allow-copy="true"], .cmd-table, .install-steps, .dc-card, .MuiDialog-paper';

function nodeToElement(target: EventTarget | Node | null): Element | null {
  if (target instanceof Element) return target;
  if (target instanceof Node) return target.parentElement;
  return null;
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName;
  if (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    (el instanceof HTMLElement && el.isContentEditable)
  ) {
    return true;
  }
  return Boolean(el.closest(ALLOW_COPY_SELECTOR));
}

function isEditableTarget(target: EventTarget | null, checkSelection = false): boolean {
  const el = nodeToElement(target);
  if (isEditableElement(el)) return true;
  if (checkSelection) {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && isEditableElement(nodeToElement(sel.anchorNode))) {
      return true;
    }
  }
  return false;
}

function CopySelectionGuard() {
  useEffect(() => {
    const preventIfNotEditable = (e: Event) => {
      const checkSel = e.type === "copy" || e.type === "cut";
      if (isEditableTarget(e.target, checkSel)) return;
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "c" || key === "x" || key === "a") {
        if (isEditableTarget(e.target, key === "c" || key === "x")) return;
        e.preventDefault();
      }
    };

    document.addEventListener("copy", preventIfNotEditable);
    document.addEventListener("cut", preventIfNotEditable);
    document.addEventListener("selectstart", preventIfNotEditable);
    document.addEventListener("contextmenu", preventIfNotEditable);
    document.addEventListener("dragstart", preventIfNotEditable);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("copy", preventIfNotEditable);
      document.removeEventListener("cut", preventIfNotEditable);
      document.removeEventListener("selectstart", preventIfNotEditable);
      document.removeEventListener("contextmenu", preventIfNotEditable);
      document.removeEventListener("dragstart", preventIfNotEditable);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}

export function ThemeRegistry({
  initialLocale,
  initialDictionary,
  initialThemePrefs,
  initialPlatformSurface,
  children,
}: ThemeRegistryProps) {
  return (
    <LocaleProvider initialLocale={initialLocale} initialDictionary={initialDictionary}>
      <MaterialYouProvider
        initialPrefs={initialThemePrefs}
        initialPlatformSurface={initialPlatformSurface}
      >
        <CopySelectionGuard />
        {children}
      </MaterialYouProvider>
    </LocaleProvider>
  );
}
