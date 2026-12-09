import { PackageOpen } from "lucide-react";

import { EquipmentCard } from "@/components/equipment/equipment-card";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";

import { getPublicEquipments } from "@/lib/api/equipment";
import type { Equipment } from "@/types/equipment";

type RawSearchParams = Record<string, string | string[] | undefined>;

type EquipmentGridProps = {
  searchParams: Promise<RawSearchParams>;
};

// A repeated search param arrives as an array, so take the first value.
function readParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }

  return value ?? "";
}

// Builds the query string the Express API expects.
function buildQuery(params: RawSearchParams) {
  const query = new URLSearchParams();

  const search = readParam(params.search);
  const category = readParam(params.category);
  const rentalType = readParam(params.rentalType);
  const priceRange = readParam(params.priceRange);
  const availability = readParam(params.availability);
  const sort = readParam(params.sort);

  if (search) query.set("search", search);
  if (category) query.set("category", category);
  if (rentalType) query.set("rentalType", rentalType);
  if (priceRange) query.set("priceRange", priceRange);
  if (availability) query.set("availability", availability);
  if (sort) query.set("sort", sort);

  return query.toString();
}

// Shown by the Suspense boundary while the API request is running.
export function EquipmentGridSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <Card key={index} className="gap-0 py-0">
          <Skeleton className="aspect-video w-full rounded-none" />
          <CardContent className="space-y-3 px-4 py-4">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-4 h-9 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export async function EquipmentGrid({ searchParams }: EquipmentGridProps) {
  const query = buildQuery(await searchParams);

  let equipments: Equipment[] = [];
  let loadError = "";

  try {
    equipments = await getPublicEquipments(query);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Could not load the equipment.";
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-6 text-sm text-destructive"
      >
        <p className="font-semibold">Could not load equipment</p>
        <p className="mt-1">{loadError}</p>
      </div>
    );
  }

  if (equipments.length === 0) {
    return (
      <Empty className="border border-dashed border-border bg-card py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <PackageOpen />
          </EmptyMedia>
          <EmptyTitle>No equipment found</EmptyTitle>
          <EmptyDescription>
            No approved equipment matches your search and filters. Try a
            different name, location, or filter option.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <section aria-labelledby="equipment-results-heading">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="equipment-results-heading"
            className="font-heading text-xl font-extrabold tracking-tight text-brand-navy"
          >
            Available equipment
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {equipments.length} {equipments.length === 1 ? "item" : "items"}{" "}
            found
          </p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {equipments.map((equipment) => (
          <EquipmentCard key={equipment._id} equipment={equipment} />
        ))}
      </div>
    </section>
  );
}
