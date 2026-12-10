"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "./cart";

/** Avoids SSR/client hydration mismatches for persisted cart state. */
export function useCartReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const unsub = useCartStore.persist.onFinishHydration(() => setReady(true));
    if (useCartStore.persist.hasHydrated()) setReady(true);
    return unsub;
  }, []);
  return ready;
}
