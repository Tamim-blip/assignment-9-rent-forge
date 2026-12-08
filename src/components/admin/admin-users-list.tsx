"use client";

import { useState } from "react";
import {
  Check,
  Loader2,
  MoreHorizontal,
  Users,
} from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";

import { updateUserRole } from "@/lib/action/users";
import type { AdminUser, UserRole } from "@/types/user";

const ROLE_LABELS: Record<UserRole, string> = {
  customar: "Customer",
  owner: "Owner",
  admin: "Admin",
};

const ROLE_STYLES: Record<UserRole, string> = {
  customar: "border-emerald-200 bg-emerald-50 text-emerald-700",
  owner: "border-brand-orange/30 bg-brand-orange/10 text-brand-orange",
  admin: "border-brand-navy/20 bg-brand-navy/10 text-brand-navy",
};

const ROLE_OPTIONS: UserRole[] = ["customar", "owner", "admin"];

// Turns the stored ISO date into something readable, e.g. "8 Dec 2026".
function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

type AdminUsersListProps = {
  initialUsers: AdminUser[];
};

export function AdminUsersList({ initialUsers }: AdminUsersListProps) {
  // The list starts with the server data; role changes update it in place.
  const [users, setUsers] = useState<AdminUser[]>(initialUsers);
  // Keeps only the user whose role is being saved from firing twice.
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleRoleChange(user: AdminUser, role: UserRole) {
    if (updatingId) {
      return;
    }

    setUpdatingId(user._id);

    try {
      const updated = await updateUserRole(user._id, role);

      setUsers((list) =>
        list.map((item) => (item._id === updated._id ? updated : item))
      );

      toast.add({
        type: "success",
        title: "Role updated",
        description: `${updated.name} is now ${ROLE_LABELS[role]}.`,
        timeout: 4000,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the role.";

      toast.add({
        type: "error",
        title: "Could not update role",
        description: message,
        priority: "high",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <Card>
      <CardHeader className="border-b border-border/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Registered users</CardTitle>
            <CardDescription>
              Everyone with an account, and the role they currently have.
            </CardDescription>
          </div>

          <Badge
            variant="outline"
            className="h-6 border-brand-orange/30 bg-brand-orange/10 px-2.5 text-brand-orange"
          >
            {users.length} users
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="px-0">
        {users.length === 0 ? (
          <Empty className="border-0 py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users />
              </EmptyMedia>
              <EmptyTitle>No users yet</EmptyTitle>
              <EmptyDescription>
                Registered users will appear here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="border-border/70 hover:bg-transparent">
                <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Name
                </TableHead>
                <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Email
                </TableHead>
                <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Role
                </TableHead>
                <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  Registration Date
                </TableHead>
                <TableHead className="h-11 w-12 px-4 text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.map((user) => {
                const isUpdating = updatingId === user._id;

                return (
                  <TableRow
                    key={user._id}
                    className="border-border/60 transition-colors hover:bg-brand-orange/5"
                  >
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-navy/10 text-sm font-semibold text-brand-navy"
                          aria-hidden="true"
                        >
                          {user.name.trim().charAt(0).toUpperCase() || "?"}
                        </span>
                        <p className="font-semibold text-brand-navy">
                          {user.name}
                        </p>
                      </div>
                    </TableCell>

                    <TableCell className="px-4 text-muted-foreground">
                      {user.email}
                    </TableCell>

                    <TableCell className="px-4">
                      <Badge
                        variant="outline"
                        className={cn("gap-1.5", ROLE_STYLES[user.role])}
                      >
                        <span
                          className="size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {ROLE_LABELS[user.role]}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-4 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </TableCell>

                    <TableCell className="px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          aria-label={`Manage ${user.name}`}
                          disabled={isUpdating}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors outline-none hover:border-border hover:bg-muted hover:text-brand-navy focus-visible:ring-2 focus-visible:ring-brand-orange/40 disabled:pointer-events-none disabled:opacity-50"
                        >
                          {isUpdating ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <MoreHorizontal className="size-4" />
                          )}
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuGroup>
                            <DropdownMenuLabel>Change role</DropdownMenuLabel>

                            {ROLE_OPTIONS.map((role) => (
                              <DropdownMenuItem
                                key={role}
                                disabled={isUpdating || user.role === role}
                                onClick={() => handleRoleChange(user, role)}
                              >
                                {user.role === role ? (
                                  <Check />
                                ) : (
                                  <span className="size-4" aria-hidden="true" />
                                )}
                                {ROLE_LABELS[role]}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
