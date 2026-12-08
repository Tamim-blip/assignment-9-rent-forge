import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { Plus } from "lucide-react";
import { cn } from "cn";

import { OwnerEquipmentList } from "@/components/owner/owner-equipment-list";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { getOwnerEquipments } from "@/lib/api/equipment";
import { auth } from "@/lib/auth";
import type { Equipment } from "@/types/equipment";

// Placeholder shown while the session and equipment list load on the server.
function EquipmentListSkeleton() {
  return (
    <Card>
      <CardHeader className="border-b border-border/70">
        <CardTitle>Equipment list</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 px-4 py-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3">
            <Skeleton className="h-9 w-16 shrink-0 rounded-md" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-1/4" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-md sm:block" />
            <Skeleton className="hidden h-6 w-16 rounded-md sm:block" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// Reads the session and the owner's equipment on the server.
async function OwnerEquipmentContent() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
      >
        Please sign in as an owner to see your equipment.
      </p>
    );
  }

  let equipments: Equipment[] = [];
  let loadError = "";

  try {
    equipments = await getOwnerEquipments(session.user.id);
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Could not load your equipment.";
  }

  if (loadError) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
      >
        {loadError}
      </p>
    );
  }

  return <OwnerEquipmentList initialEquipments={equipments} />;
}

const OwnerEquipmentPage = () => {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
            Owner dashboard
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-brand-navy">
            My equipment
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Every item you have listed for rent, with its current approval
            status.
          </p>
        </div>

        <Link
          href="/dashBoard/owner/add-equipment"
          className={cn(
            buttonVariants(),
            "h-10 gap-2 bg-brand-orange px-4 text-white hover:bg-brand-orange/90"
          )}
        >
          <Plus className="size-4" />
          Add equipment
        </Link>
      </header>

      <Suspense fallback={<EquipmentListSkeleton />}>
        <OwnerEquipmentContent />
      </Suspense>
    </div>
  );
};

export default OwnerEquipmentPage;
