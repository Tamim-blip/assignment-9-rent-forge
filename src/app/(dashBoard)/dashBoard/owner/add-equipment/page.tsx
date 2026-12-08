"use client";

import { useState, type FormEvent } from "react";
import {
  CircleDollarSign,
  ImagePlus,
  Loader2,
  Package,
  Plus,
} from "lucide-react";

import { EquipmentImageField } from "@/components/owner/equipment-image-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

import { useSession } from "@/lib/auth-client";
import { createEquipment } from "@/lib/action/equipments";
import { uploadEquipmentImage } from "@/lib/action/upload-image";
import type { EquipmentCondition, RentalType } from "@/types/equipment";
import { useRouter } from "next/navigation";

const CONDITION_OPTIONS = ["New", "Like new", "Good", "Fair"];

const CATEGORY_OPTIONS = [
  "Construction equipment",
  "Home and electronics equipment",
  "Farm equipment",
  "Cleaning equipment",
  "Event equipment",
];

export default function OwnerAddEquipmentPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter()

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageFieldKey, setImageFieldKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const form = event.currentTarget;
    setFormError("");

    if (!session?.user) {
      setFormError("Please sign in as an owner before adding equipment.");
      return;
    }

    if (!imageFile) {
      setFormError("Please upload an equipment image.");
      return;
    }

    const formData = new FormData(form);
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

    setIsSubmitting(true);

    try {
      // Upload first, then save the listing with the public image URL.
      const imageUrl = await uploadEquipmentImage(imageFile);

      await createEquipment({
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
        image: imageUrl,
        terms: readText("terms"),
        owner: {
          id: session.user.id,
          name: session.user.name ?? "",
          email: session.user.email ?? "",
        },
      });

      toast.add({
        type: "success",
        title: "Equipment added",
        description:
          "Your listing is now pending admin approval. You can add another item.",
        timeout: 5000,
      });

      form.reset();
      setImageFile(null);
      setImageFieldKey((key) => key + 1);
      router.push("/dashBoard/owner/equipment")

    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while adding the equipment.";

      setFormError(message);

      toast.add({
        type: "error",
        title: "Could not add equipment",
        description: message,
        priority: "high",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-brand-orange uppercase">
            Owner dashboard
          </p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight text-brand-navy">
            Add equipment
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            List a new item for rent. New listings are reviewed by an admin
            before they appear on the marketplace.
          </p>
        </div>

        <Badge
          variant="outline"
          className="h-6 w-fit border-brand-orange/30 bg-brand-orange/10 px-2.5 text-brand-orange"
        >
          Pending approval
        </Badge>
      </header>

      {!isPending && !session?.user ? (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          Please sign in as an owner to add equipment.
        </p>
      ) : null}

      <form onSubmit={handleSubmit} onChange={() => setFormError("")}>
        <Card>
          <CardHeader className="border-b border-border/70">
            <CardTitle>Equipment details</CardTitle>
            <CardDescription>
              Give customers clear information about what they are renting.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            <section className="space-y-5">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-orange/10 text-brand-orange">
                  <Package className="size-4" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-semibold text-brand-navy">
                    Basic information
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The name and description customers will see first.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="name">Equipment name</FieldLabel>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g. Bosch GBH 2-26 Rotary Hammer"
                    maxLength={120}
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="category">Category</FieldLabel>
                  <NativeSelect
                    id="category"
                    name="category"
                    defaultValue=""
                    required
                    className="w-full"
                  >
                    <NativeSelectOption value="" disabled>
                      Select category
                    </NativeSelectOption>
                    {CATEGORY_OPTIONS.map((category) => (
                      <NativeSelectOption key={category} value={category}>
                        {category}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  <FieldDescription>
                    Choose the category that best matches the equipment.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="condition">Condition</FieldLabel>
                  <NativeSelect
                    id="condition"
                    name="condition"
                    defaultValue=""
                    required
                    className="w-full"
                  >
                    <NativeSelectOption value="" disabled>
                      Select condition
                    </NativeSelectOption>
                    {CONDITION_OPTIONS.map((option) => (
                      <NativeSelectOption key={option} value={option}>
                        {option}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>

                <Field>
                  <FieldLabel htmlFor="brand">Brand</FieldLabel>
                  <Input
                    id="brand"
                    name="brand"
                    placeholder="e.g. Bosch"
                    maxLength={60}
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="model">Model</FieldLabel>
                  <Input
                    id="model"
                    name="model"
                    placeholder="e.g. GBH 2-26"
                    maxLength={60}
                    required
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="location">Location</FieldLabel>
                  <Input
                    id="location"
                    name="location"
                    placeholder="e.g. Gulshan, Dhaka"
                    maxLength={120}
                    required
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea
                    id="description"
                    name="description"
                    placeholder="Describe the equipment, what is included, and how it should be used."
                    maxLength={1000}
                    required
                    className="min-h-28"
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-5 border-t border-border/70 pt-6">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-orange/10 text-brand-orange">
                  <CircleDollarSign className="size-4" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-semibold text-brand-navy">
                    Rental details
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Set how the equipment is priced and how many units you have.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="price">Rental price</FieldLabel>
                  <Input
                    id="price"
                    name="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 2500"
                    required
                  />
                  <FieldDescription>
                    The amount charged for one rental period.
                  </FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="rentalType">Rental type</FieldLabel>
                  <NativeSelect
                    id="rentalType"
                    name="rentalType"
                    defaultValue=""
                    required
                    className="w-full"
                  >
                    <NativeSelectOption value="" disabled>
                      Select rental type
                    </NativeSelectOption>
                    <NativeSelectOption value="Daily">Daily</NativeSelectOption>
                    <NativeSelectOption value="Weekly">
                      Weekly
                    </NativeSelectOption>
                    <NativeSelectOption value="Monthly">
                      Monthly
                    </NativeSelectOption>
                  </NativeSelect>
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="quantity">Available quantity</FieldLabel>
                  <Input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="1"
                    step="1"
                    placeholder="e.g. 2"
                    required
                  />
                  <FieldDescription>
                    How many units are available to rent right now.
                  </FieldDescription>
                </Field>
              </div>
            </section>

            <section className="space-y-5 border-t border-border/70 pt-6">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-orange/10 text-brand-orange">
                  <ImagePlus className="size-4" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-semibold text-brand-navy">
                    Photos and terms
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    A clear photo and fair rental terms help customers book with
                    confidence.
                  </p>
                </div>
              </div>

              <EquipmentImageField
                key={imageFieldKey}
                onFileChange={setImageFile}
                disabled={isSubmitting}
              />

              <Field>
                <FieldLabel htmlFor="terms">
                  Rental terms and conditions
                </FieldLabel>
                <Textarea
                  id="terms"
                  name="terms"
                  placeholder="e.g. Equipment must be returned clean. Late returns may incur an extra day's charge."
                  maxLength={1000}
                  required
                  className="min-h-32"
                />
                <FieldDescription>
                  Customers see these terms on the equipment details page.
                </FieldDescription>
              </Field>
            </section>

            {formError ? <FieldError>{formError}</FieldError> : null}
          </CardContent>

          <CardFooter className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-muted-foreground">
              New listings start as{" "}
              <span className="font-semibold text-brand-navy">Pending</span> and
              appear publicly after an admin approves them.
            </p>

            <Button
              type="submit"
              disabled={isSubmitting || isPending}
              className="h-10 gap-2 bg-brand-orange px-5 text-white hover:bg-brand-orange/90 focus-visible:ring-brand-orange/60"
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              {isSubmitting ? "Adding equipment..." : "Add equipment"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}
