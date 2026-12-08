"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { getEquipmentDetails } from "@/lib/api/equipment";
import type { Equipment, EquipmentStatus } from "@/types/equipment";

const STATUS_STYLES: Record<EquipmentStatus, string> = {
  Pending: "border-brand-orange/30 bg-brand-orange/10 text-brand-orange",
  Approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Rejected: "border-destructive/30 bg-destructive/10 text-destructive",
};

type ViewEquipmentDialogProps = {
  equipmentId: string;
  ownerId: string;
  onClose: () => void;
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-muted/30 px-3 py-2">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-brand-navy">{value}</p>
    </div>
  );
}

export function ViewEquipmentDialog({
  equipmentId,
  ownerId,
  onClose,
}: ViewEquipmentDialogProps) {
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function loadEquipment() {
      try {
        const data = await getEquipmentDetails(equipmentId, ownerId);

        if (!ignore) {
          setEquipment(data);
        }
      } catch (loadError) {
        if (!ignore) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load the equipment."
          );
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadEquipment();

    return () => {
      ignore = true;
    };
  }, [equipmentId, ownerId, reloadKey]);

  function handleRetry() {
    setIsLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <DialogTitle className="text-lg text-brand-navy">
                {equipment ? equipment.name : "Equipment details"}
              </DialogTitle>
              <DialogDescription>
                {equipment
                  ? equipment.category
                  : "Loading the listing details..."}
              </DialogDescription>
            </div>

            {equipment ? (
              <Badge
                variant="outline"
                className={STATUS_STYLES[equipment.status]}
              >
                {equipment.status}
              </Badge>
            ) : null}
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading equipment...
          </div>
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
        ) : equipment ? (
          <div className="space-y-5">
            {/* ImgBB images are external, so a plain img is used here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={equipment.image}
              alt={equipment.name}
              className="aspect-video w-full rounded-lg border border-border/70 bg-muted object-cover"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <DetailRow
                label="Rental price"
                value={`৳ ${equipment.price.toLocaleString("en-US")} / ${equipment.rentalType}`}
              />
              <DetailRow
                label="Available quantity"
                value={equipment.quantity}
              />
              <DetailRow label="Condition" value={equipment.condition} />
              <DetailRow
                label="Brand and model"
                value={`${equipment.brand} · ${equipment.model}`}
              />
              <DetailRow label="Location" value={equipment.location} />
              <DetailRow
                label="Added"
                value={formatDate(equipment.createdAt)}
              />
            </div>

            <section className="space-y-2 rounded-lg border border-border/70 p-3">
              <h3 className="font-heading text-sm font-semibold text-brand-navy">
                Description
              </h3>
              <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {equipment.description}
              </p>
            </section>

            <section className="space-y-2 rounded-lg border border-border/70 p-3">
              <h3 className="font-heading text-sm font-semibold text-brand-navy">
                Rental terms and conditions
              </h3>
              <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {equipment.terms}
              </p>
            </section>
          </div>
        ) : null}

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
