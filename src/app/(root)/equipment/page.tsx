import type { Metadata } from "next";
import { Suspense } from "react";
import { Package } from "lucide-react";

import { EquipmentFilters } from "@/components/equipment/equipment-filters";
import {
  EquipmentGrid,
  EquipmentGridSkeleton,
} from "@/components/equipment/equipment-grid";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "All Equipment | RentForge",
  description:
    "Browse approved construction, farm, cleaning, event, and home equipment available to rent on RentForge.",
};

// The filter bar reads searchParams in the browser, so it needs its own
// Suspense boundary to keep the rest of the page in the static shell.
function EquipmentFiltersSkeleton() {
  return (
    <div className="rounded-xl bg-card p-4 shadow-lg shadow-brand-navy/5 ring-1 ring-foreground/10 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Skeleton className="size-8 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
        <Skeleton className="h-8 w-44" />
      </div>

      <Skeleton className="h-10 w-full" />

      <div className="mt-5 grid gap-6 border-t border-border/70 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AllEquipmentPage({
  searchParams,
}: PageProps<"/equipment">) {
  return (
    <div className="min-h-screen bg-muted/30 pb-16">
      <section className="bg-brand-navy">
        <div className="mx-auto w-full max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[0.7rem] font-semibold tracking-[0.18em] text-white uppercase backdrop-blur">
            <Package className="size-3.5 text-brand-orange" aria-hidden="true" />
            Equipment marketplace
          </span>

          <h1 className="mt-4 font-heading text-4xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
            All equipment
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/70">
            Browse approved equipment from trusted owners. Search by name or
            location, filter by category and price, and book the right tool for
            your next job.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="-mt-16">
          <Suspense fallback={<EquipmentFiltersSkeleton />}>
            <EquipmentFilters />
          </Suspense>
        </div>

        <div className="mt-10">
          <Suspense fallback={<EquipmentGridSkeleton />}>
            <EquipmentGrid searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
