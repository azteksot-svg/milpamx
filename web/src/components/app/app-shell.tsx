"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { PhoneFrame } from "./phone-frame";
import { TabBar } from "./tab-bar";
import { useAppStore } from "@/lib/store";

export function AppShell({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Wait for zustand persist rehydration
    const unsub = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAppStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  return (
    <PhoneFrame>
      {hydrated ? (
        <>
          {children}
          <Suspense fallback={null}>
            <TabBar />
          </Suspense>
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
      )}
    </PhoneFrame>
  );
}
