"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";


import type {
  Equipment,
  EquipmentCondition,
  EquipmentDetailsInput,
  RentalType,
} from "@/types/equipment";
import { updateEquipment } from "@/lib/action/equipments";

type EditEquipmentDialogProps = {
  equipment: Equipment;
  onClose: () => void;
  onUpdated: (equipment: Equipment) => void;
};

const RENTAL_TYPES: RentalType[] = ["Daily", "Weekly", "Monthly"];
const CONDITIONS: EquipmentCondition[] = ["New", "Like new", "Good", "Fair"];

export function EditEquipmentDialog({
  equipment,
  onClose,
  onUpdated,
}: EditEquipmentDialogProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSaving) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    const readText = (field: string) =>
      String(formData.get(field) ?? "").trim();

    const price = Number(formData.get("price"));
    const quantity = Number(formData.get("quantity"));

    if (!Number.isFinite(price) || price <= 0) {
      setFormError("Rental price must be greater than 0.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      setFormError("Available quantity must be a whole number of at least 1.");
      return;
    }

    const details: EquipmentDetailsInput = {
      name: readText("name"),
      description: readText("description"),
      category: readText("category"),
      location: readText("location"),
      price,
      rentalType: readText("rentalType") as RentalType,
      quantity,
      condition: readText("condition") as EquipmentCondition,
      brand: readText("brand"),
      model: readText("model"),
      terms: readText("terms"),
    };

    setIsSaving(true);
    setFormError("");

    try {
      const updated = await updateEquipment(
        equipment._id,
        equipment.owner.id,
        details
      );

      toast.add({
        type: "success",
        title: "Equipment updated",
        description: `${updated.name} was saved successfully.`,
        timeout: 4000,
      });

      onUpdated(updated);
      onClose();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the equipment.";

      setFormError(message);

      toast.add({
        type: "error",
        title: "Could not update equipment",
        description: message,
        priority: "high",
      });
    } finally {
      setIsSaving(false);
    }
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
          <DialogTitle>Edit equipment</DialogTitle>
          <DialogDescription>
            Update the details customers see. The photo and approval status
            stay unchanged.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          onChange={() => setFormError("")}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="edit-name">Equipment name</FieldLabel>
              <Input
                id="edit-name"
                name="name"
                defaultValue={equipment.name}
                maxLength={120}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-category">Category</FieldLabel>
              <Input
                id="edit-category"
                name="category"
                defaultValue={equipment.category}
                maxLength={60}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-brand">Brand</FieldLabel>
              <Input
                id="edit-brand"
                name="brand"
                defaultValue={equipment.brand}
                maxLength={60}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-model">Model</FieldLabel>
              <Input
                id="edit-model"
                name="model"
                defaultValue={equipment.model}
                maxLength={60}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-location">Location</FieldLabel>
              <Input
                id="edit-location"
                name="location"
                defaultValue={equipment.location}
                maxLength={120}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-price">Rental price</FieldLabel>
              <Input
                id="edit-price"
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                defaultValue={equipment.price}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-rentalType">Rental type</FieldLabel>
              <NativeSelect
                id="edit-rentalType"
                name="rentalType"
                defaultValue={equipment.rentalType}
                required
                className="w-full"
              >
                {RENTAL_TYPES.map((type) => (
                  <NativeSelectOption key={type} value={type}>
                    {type}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-quantity">Available quantity</FieldLabel>
              <Input
                id="edit-quantity"
                name="quantity"
                type="number"
                min="1"
                step="1"
                defaultValue={equipment.quantity}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="edit-condition">Condition</FieldLabel>
              <NativeSelect
                id="edit-condition"
                name="condition"
                defaultValue={equipment.condition}
                required
                className="w-full"
              >
                {CONDITIONS.map((condition) => (
                  <NativeSelectOption key={condition} value={condition}>
                    {condition}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>

            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="edit-description">Description</FieldLabel>
              <Textarea
                id="edit-description"
                name="description"
                defaultValue={equipment.description}
                maxLength={1000}
                required
                className="min-h-24"
              />
            </Field>

            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="edit-terms">
                Rental terms and conditions
              </FieldLabel>
              <Textarea
                id="edit-terms"
                name="terms"
                defaultValue={equipment.terms}
                maxLength={1000}
                required
                className="min-h-24"
              />
            </Field>
          </div>

          {formError ? <FieldError>{formError}</FieldError> : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSaving}
              className="gap-2 bg-brand-orange px-4 text-white hover:bg-brand-orange/90"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {isSaving ? "Saving..." : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
