import type { ReactNode } from "react";

import { BrandMark, BrandPanel } from "@/components/auth/brand-panel";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-theme min-h-svh bg-secondary/60">
      <div className="grid min-h-svh lg:grid-cols-2">
        <BrandPanel />

        <div className="relative flex min-h-svh flex-col overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--brand-orange)_0%,transparent_55%)] opacity-[0.06]"
          />

          <header className="relative z-10 flex justify-center px-6 pt-8 lg:hidden">
            <BrandMark />
          </header>

          <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
            <div className="w-full max-w-md">{children}</div>
          </div>

          <footer className="relative z-10 px-6 pb-6 text-center text-xs text-muted-foreground">
            © 2026 RentForge. All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
}
