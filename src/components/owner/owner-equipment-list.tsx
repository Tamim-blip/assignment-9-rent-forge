"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Eye,
  MoreHorizontal,
  PackageOpen,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { DeleteEquipmentDialog } from "@/components/owner/delete-equipment-dialog";
import { EditEquipmentDialog } from "@/components/owner/edit-equipment-dialog";
import { ViewEquipmentDialog } from "@/components/owner/view-equipment-dialog";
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

type OwnerEquipmentListProps = {
  initialEquipments: Equipment[];
};

export function OwnerEquipmentList({
  initialEquipments,
}: OwnerEquipmentListProps) {
  // The list starts with the server data; edit and delete update it in place.
  const [equipments, setEquipments] = useState<Equipment[]>(initialEquipments);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(
    null
  );
  const [deletingEquipment, setDeletingEquipment] =
    useState<Equipment | null>(null);
  const [viewingEquipment, setViewingEquipment] = useState<Equipment | null>(
    null
  );

  return (
    <>
      <Card>
        <CardHeader className="border-b border-border/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Equipment list</CardTitle>
              <CardDescription>
                New listings stay pending until an admin approves them.
              </CardDescription>
            </div>

            <Badge
              variant="outline"
              className="h-6 border-brand-orange/30 bg-brand-orange/10 px-2.5 text-brand-orange"
            >
              {equipments.length} listed
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="px-0">
          {equipments.length === 0 ? (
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
              <TableHeader className="bg-muted/40">
                <TableRow className="border-border/70 hover:bg-transparent">
                  <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Equipment Name
                  </TableHead>
                  <TableHead className="hidden h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase md:table-cell">
                    Category
                  </TableHead>
                  <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Rental Price
                  </TableHead>
                  <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Available Quantity
                  </TableHead>
                  <TableHead className="hidden h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase lg:table-cell">
                    Added
                  </TableHead>
                  <TableHead className="h-11 px-4 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Status
                  </TableHead>
                  <TableHead className="h-11 w-12 px-4 text-right">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {equipments.map((equipment) => (
                  <TableRow
                    key={equipment._id}
                    className="border-border/60 transition-colors hover:bg-brand-orange/5"
                  >
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={equipment.image}
                          alt={equipment.name}
                          loading="lazy"
                          className="h-9 w-16 shrink-0 rounded-md border border-border/60 bg-muted object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-brand-navy">
                            {equipment.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {equipment.brand} · {equipment.model}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="hidden px-4 md:table-cell">
                      <span
                        title={equipment.category}
                        className="inline-block max-w-40 truncate rounded-md bg-muted px-2 py-1 text-xs font-medium text-brand-navy"
                      >
                        {equipment.category}
                      </span>
                    </TableCell>

                    <TableCell className="px-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-brand-orange">
                          ৳ {equipment.price.toLocaleString("en-US")}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          / {equipment.rentalType}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="px-4">
                      <span className="font-medium text-brand-navy">
                        {equipment.quantity}
                      </span>
                    </TableCell>

                    <TableCell className="hidden px-4 text-muted-foreground lg:table-cell">
                      {formatDate(equipment.createdAt)}
                    </TableCell>

                    <TableCell className="px-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          "gap-1.5",
                          STATUS_STYLES[equipment.status]
                        )}
                      >
                        <span
                          className="size-1.5 rounded-full bg-current"
                          aria-hidden="true"
                        />
                        {equipment.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          aria-label={`Actions for ${equipment.name}`}
                          className="inline-flex size-8 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors outline-none hover:border-border hover:bg-muted hover:text-brand-navy focus-visible:ring-2 focus-visible:ring-brand-orange/40"
                        >
                          <MoreHorizontal className="size-4" />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => setViewingEquipment(equipment)}
                          >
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

      {viewingEquipment ? (
        <ViewEquipmentDialog
          equipmentId={viewingEquipment._id}
          ownerId={viewingEquipment.owner.id}
          onClose={() => setViewingEquipment(null)}
        />
      ) : null}
    </>
  );
}
