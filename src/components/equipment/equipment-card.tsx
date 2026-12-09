import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  MapPin,
  PackageCheck,
  PackageX,
} from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import type { Equipment } from "@/types/equipment";

type EquipmentCardProps = {
  equipment: Equipment;
};

export function EquipmentCard({ equipment }: EquipmentCardProps) {
  const isAvailable = equipment.quantity > 0;

  return (
    <Card className="group h-full gap-0 py-0 ring-1 ring-foreground/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:ring-brand-orange/30 motion-reduce:transform-none motion-reduce:transition-none">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {/* ImgBB URLs are external, so a plain img keeps the setup simple. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={equipment.image}
          alt={equipment.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
        />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <Badge className="max-w-[65%] border-white/20 bg-brand-navy/85 text-white backdrop-blur-sm">
            <span className="truncate">{equipment.category}</span>
          </Badge>

          <Badge
            variant="outline"
            className={cn(
              "gap-1.5 backdrop-blur-sm",
              isAvailable
                ? "border-emerald-200 bg-emerald-50/95 text-emerald-700"
                : "border-destructive/30 bg-destructive/10 text-destructive"
            )}
          >
            {isAvailable ? (
              <PackageCheck className="size-3" aria-hidden="true" />
            ) : (
              <PackageX className="size-3" aria-hidden="true" />
            )}
            {isAvailable ? "Available" : "Unavailable"}
          </Badge>
        </div>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3 px-4 py-4">
        <div>
          <h2 className="line-clamp-2 font-heading text-base font-bold tracking-tight text-brand-navy">
            {equipment.name}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin
            className="size-4 shrink-0 text-brand-orange"
            aria-hidden="true"
          />
          <span className="line-clamp-1">{equipment.location}</span>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarClock className="size-4 shrink-0 text-brand-navy/60" aria-hidden="true" />
          <span>{equipment.rentalType} rental</span>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-border/70 pt-3">
          <div>
            <p className="text-lg font-extrabold text-brand-orange">
              ৳ {equipment.price.toLocaleString("en-US")}
            </p>
            <p className="text-xs text-muted-foreground">
              per {equipment.rentalType.toLowerCase()}
            </p>
          </div>

          <p className="text-xs font-medium text-muted-foreground">
            {isAvailable ? `${equipment.quantity} in stock` : "Out of stock"}
          </p>
        </div>
      </CardContent>

      <CardFooter className="border-border/70 bg-muted/30 px-4 py-3">
        <Link
          href={`/equipment/${equipment._id}`}
          className={cn(
            buttonVariants(),
            "h-9 w-full gap-1.5 bg-brand-orange text-white hover:bg-brand-orange/90 focus-visible:ring-brand-orange/60"
          )}
        >
          View details
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  );
}
