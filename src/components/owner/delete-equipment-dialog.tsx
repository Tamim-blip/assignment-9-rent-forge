"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "@/components/ui/toast";

import { deleteEquipment } from "@/lib/action/equipments";
import type { Equipment } from "@/types/equipment";

type DeleteEquipmentDialogProps = {
  equipment: Equipment;
  onClose: () => void;
  onDeleted: (equipmentId: string) => void;
};

export function DeleteEquipmentDialog({
  equipment,
  onClose,
  onDeleted,
}: DeleteEquipmentDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    if (isDeleting) {
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      await deleteEquipment(equipment._id, equipment.owner.id);

      toast.add({
        type: "success",
        title: "Equipment deleted",
        description: `${equipment.name} was removed from your listings.`,
        timeout: 4000,
      });

      onDeleted(equipment._id);
      onClose();
    } catch (deleteError) {
      const message =
        deleteError instanceof Error
          ? deleteError.message
          : "Something went wrong while deleting the equipment.";

      setError(message);

      toast.add({
        type: "error",
        title: "Could not delete equipment",
        description: message,
        priority: "high",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-destructive/10 text-destructive">
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Delete this equipment?</AlertDialogTitle>
          <AlertDialogDescription>
            &quot;{equipment.name}&quot; will be permanently removed from your
            listings. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>

          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="gap-2 bg-destructive text-white hover:bg-destructive/90"
          >
            {isDeleting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            {isDeleting ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
