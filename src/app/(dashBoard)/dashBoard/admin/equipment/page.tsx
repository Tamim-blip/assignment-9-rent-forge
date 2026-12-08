import { Suspense } from "react";
import { headers } from "next/headers";

import { AdminEquipmentList } from "@/components/admin/admin-equipment-list";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { getAllEquipments } from "@/lib/api/equipment";
import { auth } from "@/lib/auth";
import type { Equipment } from "@/types/equipment";

// Placeholder shown while the session and equipment list load on the server.
function EquipmentListSkeleton() {
  return (
    <Card>
      <CardHeader className="border-b border-border/70">
        <CardTitle>All equipment</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 px-4 py-4">
        {Array.from({ length: 5 }).map((_, index) => (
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

// Reads the session and every listing on the server.
async function AdminEquipmentContent() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user || session.user.role !== "admin") {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
      >
        Please sign in as an admin to manage equipment.
      </p>
    );
  }

  let equipments: Equipment[] = [];
  let loadError = "";

  try {
    equipments = await getAllEquipments();
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Could not load the equipment.";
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

  return <AdminEquipmentList initialEquipments={equipments} />;
}

const AdminEquipmentPage = () => {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
          Admin dashboard
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-brand-navy">
          All equipment
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Every listing on the marketplace. Approve new items, reject unsuitable
          ones, and keep the details up to date.
        </p>
      </header>

      <Suspense fallback={<EquipmentListSkeleton />}>
        <AdminEquipmentContent />
      </Suspense>
    </div>
  );
};

export default AdminEquipmentPage;
