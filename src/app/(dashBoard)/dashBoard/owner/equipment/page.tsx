"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Eye,
  Loader2,
  MoreHorizontal,
  PackageOpen,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EditEquipmentDialog } from "@/components/owner/edit-equipment-dialog";
import { DeleteEquipmentDialog } from "@/components/owner/delete-equipment-dialog";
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
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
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

import { getOwnerEquipments } from "@/lib/api/equipment";
import { useSession } from "@/lib/auth-client";
import type { Equipment, EquipmentStatus } from "@/types/equipment";

const STATUS_STYLES: Record<EquipmentStatus, string> = {
  Pending: "border-brand-orange/30 bg-brand-orange/10 text-brand-orange",
  Approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

// Turns the stored ISO date into something readable, e.g. "8 Dec 2026".
function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const OwnerEquipmentPage = () => {
  const { data: session, isPending } = useSession();

  const [equipments, setEquipments] = useState<Equipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(
    null
  );
  const [deletingEquipment, setDeletingEquipment] =
    useState<Equipment | null>(null);

  const ownerId = session?.user?.id;

  useEffect(() => {
    if (!ownerId) {
      return;
    }

    const currentOwnerId = ownerId;

    // Prevents an old request from updating the page after the owner changes.
    let ignore = false;

    async function loadEquipments() {
      try {
        const data = await getOwnerEquipments(currentOwnerId);

        if (!ignore) {
          setEquipments(data);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load your equipment."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadEquipments();

    return () => {
      ignore = true;
    };
  }, [ownerId, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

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

      <Card>
        <CardHeader className="border-b border-border/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Equipment list</CardTitle>
              <CardDescription>
                New listings stay pending until an admin approves them.
              </CardDescription>
            </div>

            {!isLoading && !error && ownerId ? (
              <Badge
                variant="outline"
                className="h-6 border-brand-orange/30 bg-brand-orange/10 px-2.5 text-brand-orange"
              >
                {equipments.length} listed
              </Badge>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="px-0">
          {isPending || (ownerId && isLoading) ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading your equipment...
            </div>
          ) : !ownerId ? (
            <p
              role="alert"
              className="mx-4 my-6 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              Please sign in as an owner to see your equipment.
            </p>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <AlertCircle className="size-6 text-destructive" />
              <p className="max-w-md text-sm text-destructive">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Try again
              </button>
            </div>
          ) : equipments.length === 0 ? (
            <Empty className="border-0 py-16">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <PackageOpen />
                </EmptyMedia>
                <EmptyTitle>No equipment yet</EmptyTitle>
                <EmptyDescription>
                  You have not listed anything for rent. Add your first item to
                  get started.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Link
                  href="/dashBoard/owner/add-equipment"
                  className={cn(
                    buttonVariants(),
                    "gap-2 bg-brand-orange px-4 text-white hover:bg-brand-orange/90"
                  )}
                >
                  <Plus className="size-4" />
                  Add equipment
                </Link>
              </EmptyContent>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Equipment</TableHead>
                  <TableHead className="px-4">Quantity</TableHead>
                  <TableHead className="px-4">Added</TableHead>
                  <TableHead className="px-4">Brand</TableHead>
                  <TableHead className="px-4">Price</TableHead>
                  <TableHead className="px-4">Condition</TableHead>
                  <TableHead className="px-4">Status</TableHead>
                  <TableHead className="w-12 px-4 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {equipments.map((equipment) => (
                  <TableRow key={equipment._id}>
                    <TableCell className="px-4 font-semibold text-brand-navy">
                      {equipment.name}
                    </TableCell>

                    <TableCell className="px-4 text-muted-foreground">
                      {equipment.quantity}
                    </TableCell>

                    <TableCell className="px-4 text-muted-foreground">
                      {formatDate(equipment.createdAt)}
                    </TableCell>
                    <TableCell className="px-4 text-muted-foreground">
                      {equipment.brand}
                    </TableCell>

                    <TableCell className="px-4">
                      <span className="font-semibold text-brand-orange">
                        ৳ {equipment.price.toLocaleString("en-US")}
                      </span>
                      <span className="text-muted-foreground">
                        {" "}
                        / {equipment.rentalType}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 text-muted-foreground">
                      {equipment.condition}
                    </TableCell>

                    <TableCell className="px-4">
                      <Badge
                        variant="outline"
                        className={STATUS_STYLES[equipment.status]}
                      >
                        {equipment.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          aria-label={`Actions for ${equipment.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-brand-navy focus-visible:ring-2 focus-visible:ring-brand-orange/40"
                        >
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye />
                            View details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setEditingEquipment(equipment)}
                          >
                            <Pencil />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeletingEquipment(equipment)}
                          >
                            <Trash2 />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {editingEquipment ? (
        <EditEquipmentDialog
          equipment={editingEquipment}
          onClose={() => setEditingEquipment(null)}
          onUpdated={(updated) =>
            setEquipments((list) =>
              list.map((item) => (item._id === updated._id ? updated : item))
            )
          }
        />
      ) : null}

      {deletingEquipment ? (
        <DeleteEquipmentDialog
          equipment={deletingEquipment}
          onClose={() => setDeletingEquipment(null)}
          onDeleted={(deletedId) =>
            setEquipments((list) =>
              list.filter((item) => item._id !== deletedId)
            )
          }
        />
      ) : null}
    </div>
  );
};

export default OwnerEquipmentPage;
