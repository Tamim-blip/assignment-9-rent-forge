import type { ReactNode } from "react";

type AuthFormCardProps = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function AuthFormCard({
  eyebrow,
  title,
  description,
  children,
}: AuthFormCardProps) {
  return (
    <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-[0_24px_60px_-32px_rgba(16,31,53,0.28)] sm:p-8">
      <header>
        <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </header>

      <div className="mt-7 space-y-6">{children}</div>
    </div>
  );
}
