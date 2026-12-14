"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * Storefront UI micro-copy (badges, buttons, empty states) comes from the
 * database like everything else. The layout reads `site_settings` on the
 * server and hands the resolved strings to client components through this
 * context, so nothing editable is compiled into the bundle.
 */
const UiCopyContext = createContext<Record<string, string>>({});

export function UiCopyProvider({
  value,
  children,
}: {
  value: Record<string, string>;
  children: ReactNode;
}) {
  return <UiCopyContext.Provider value={value}>{children}</UiCopyContext.Provider>;
}

export function useUiCopy(key: string, fallback: string) {
  const copy = useContext(UiCopyContext);
  const value = copy[key]?.trim();
  return value ? value : fallback;
}
