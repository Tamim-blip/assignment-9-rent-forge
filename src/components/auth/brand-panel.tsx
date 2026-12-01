import Image from "next/image";
import { CalendarClock, Hammer, ShieldCheck, Truck } from "lucide-react";
import { cn } from "cn";
import Link from "next/link";

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Verified suppliers",
    description: "Every listing is vetted, insured, and quality-checked.",
  },
  {
    icon: CalendarClock,
    title: "Flexible rentals",
    description: "Book by the day, week, or month with no long-term commitment.",
  },
  {
    icon: Truck,
    title: "Delivered ready",
    description: "Equipment arrives on site, fueled and ready to work.",
  },
] as const;

const STATS = [
  { value: "300+", label: "Trusted suppliers" },
  { value: "12k+", label: "Rentals completed" },
  { value: "4.9/5", label: "Average rating" },
] as const;

export function BrandMark({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link href={'/'}>
    <div className="flex items-center gap-2.5">
     
      <span className="flex size-9 items-center justify-center rounded-lg bg-brand-orange text-white shadow-sm">
        <Hammer className="size-5" strokeWidth={2.25} aria-hidden="true" />
      </span>
      <span
        className={cn(
          "text-xl font-extrabold tracking-tight",
          inverted ? "text-white" : "text-brand-navy"
        )}
      >
        Rent<span className="text-brand-orange">Forge</span>
      </span>
     
    </div>
    </Link>
  );
}

export function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-brand-navy text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      <Image
        src="/banner-images/construction.avif"
        alt=""
        fill
        sizes="50vw"
        className="object-cover opacity-20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-brand-navy via-brand-navy/95 to-brand-navy/70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/3 size-96 rounded-full bg-brand-orange/25 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 size-96 rounded-full bg-sky-400/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px]"
      />

      <div className="relative z-10">
        <BrandMark inverted />
      </div>

      <div className="relative z-10 max-w-lg py-12">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[0.7rem] font-semibold tracking-[0.18em] text-white/80 uppercase backdrop-blur">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-brand-orange"
          />
          Equipment rental, simplified
        </span>

        <p className="mt-6 text-4xl leading-[1.08] font-extrabold tracking-tight text-balance xl:text-5xl">
          The right gear, right when you need it.
        </p>

        <p className="mt-5 max-w-md text-base leading-relaxed text-pretty text-white/70">
          Rent professional-grade equipment from trusted local suppliers — with
          delivery, insurance, and support included.
        </p>

        <ul className="mt-10 space-y-5">
          {TRUST_POINTS.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-brand-orange">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-white/60">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 flex items-center gap-8 border-t border-white/10 pt-6">
        {STATS.map(({ value, label }) => (
          <div key={label}>
            <p className="text-xl font-extrabold tracking-tight text-white">
              {value}
            </p>
            <p className="mt-0.5 text-xs text-white/55">{label}</p>
          </div>
        ))}
      </div>
    </aside>
  );
}
