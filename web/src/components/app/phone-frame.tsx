"use client";

import type { ReactNode } from "react";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Mobile (<md): passthrough, no chrome */}
      <div className="md:hidden min-h-screen flex flex-col">{children}</div>

      {/* Desktop (≥md): centered phone bezel */}
      <div className="hidden md:flex min-h-screen items-center justify-center py-10 relative overflow-hidden">
        {/* Ambient background matches hero */}
        <div
          aria-hidden
          className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-accent/20 blur-3xl -z-10"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 right-0 w-[500px] h-[500px] rounded-full bg-action/10 blur-3xl -z-10"
        />

        <div className="relative w-[390px] h-[844px] rounded-[44px] bg-primary p-3 shadow-2xl shadow-primary/25">
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-primary rounded-b-2xl z-10" />
          <div className="w-full h-full rounded-[36px] bg-bg overflow-y-auto relative">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
