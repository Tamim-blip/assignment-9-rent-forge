import { Suspense } from "react";
import { headers } from "next/headers";

import { AdminUsersList } from "@/components/admin/admin-users-list";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import { getAllUsers } from "@/lib/api/users";
import { auth } from "@/lib/auth";
import type { AdminUser } from "@/types/user";

// Placeholder shown while the session and user list load on the server.
function UsersListSkeleton() {
  return (
    <Card>
      <CardHeader className="border-b border-border/70">
        <CardTitle>Registered users</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 px-4 py-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3">
            <Skeleton className="size-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
            <Skeleton className="hidden h-6 w-16 rounded-md sm:block" />
            <Skeleton className="hidden h-6 w-24 rounded-md md:block" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// Reads the session and every registered user on the server.
async function AdminUsersContent() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user || session.user.role !== "admin") {
    return (
      <p
        role="alert"
        className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
      >
        Please sign in as an admin to manage users.
      </p>
    );
  }

  let users: AdminUser[] = [];
  let loadError = "";

  try {
    users = await getAllUsers();
  } catch (error) {
    loadError =
      error instanceof Error ? error.message : "Could not load the users.";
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

  return <AdminUsersList initialUsers={users} />;
}

const AdminUsersPage = () => {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
          Admin dashboard
        </p>
        <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-brand-navy">
          All users
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Everyone registered on the platform. Update a user&apos;s role to give
          or remove owner and admin access.
        </p>
      </header>

      <Suspense fallback={<UsersListSkeleton />}>
        <AdminUsersContent />
      </Suspense>
    </div>
  );
};

export default AdminUsersPage;
