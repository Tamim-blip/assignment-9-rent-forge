"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";

import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type FilterOption = {
  value: string;
  label: string;
};

// Kept in sync with the categories owners can choose when adding equipment.
const CATEGORY_OPTIONS: FilterOption[] = [
  { value: "all", label: "All categories" },
  { value: "Construction equipment", label: "Construction equipment" },
  {
    value: "Home and electronics equipment",
    label: "Home and electronics equipment",
  },
  { value: "Farm equipment", label: "Farm equipment" },
  { value: "Cleaning equipment", label: "Cleaning equipment" },
  { value: "Event equipment", label: "Event equipment" },
];

const RENTAL_TYPE_OPTIONS: FilterOption[] = [
  { value: "all", label: "All rental types" },
  { value: "Daily", label: "Daily" },
  { value: "Weekly", label: "Weekly" },
  { value: "Monthly", label: "Monthly" },
];

const PRICE_RANGE_OPTIONS: FilterOption[] = [
  { value: "all", label: "Any price" },
  { value: "under-1000", label: "Under ৳1,000" },
  { value: "1000-5000", label: "৳1,000 – ৳5,000" },
  { value: "over-5000", label: "Over ৳5,000" },
];

const AVAILABILITY_OPTIONS: FilterOption[] = [
  { value: "all", label: "Any availability" },
  { value: "available", label: "Available only" },
  { value: "unavailable", label: "Unavailable only" },
];

const SORT_OPTIONS: FilterOption[] = [
  { value: "newest", label: "Recently added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

type RadioFilterProps = {
  legend: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
};

function RadioFilter({ legend, value, options, onChange }: RadioFilterProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        {legend}
      </legend>

      <RadioGroup
        value={value}
        onValueChange={(nextValue) => onChange(String(nextValue))}
        className="gap-2.5"
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2.5 text-sm text-brand-navy"
          >
            <RadioGroupItem value={option.value} />
            <span>{option.label}</span>
          </label>
        ))}
      </RadioGroup>
    </fieldset>
  );
}

export function EquipmentFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchTimer = useRef<number | null>(null);
  const [searchValue, setSearchValue] = useState(
    searchParams.get("search") ?? ""
  );

  // Stop a pending search timer if the component unmounts.
  useEffect(() => {
    return () => {
      if (searchTimer.current !== null) {
        window.clearTimeout(searchTimer.current);
      }
    };
  }, []);

  function goToParams(params: URLSearchParams) {
    const query = params.toString();

    router.push(query ? `/equipment?${query}` : "/equipment", {
      scroll: false,
    });
  }

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());

    // "all" and "newest" are the defaults, so keep them out of the URL.
    if (value && value !== "all" && value !== "newest") {
      params.set(key, value);
    } else {
      params.delete(key);
    }

    goToParams(params);
  }

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setSearchValue(value);

    if (searchTimer.current !== null) {
      window.clearTimeout(searchTimer.current);
    }

    // Wait briefly so typing does not send one request per keystroke.
    searchTimer.current = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);

      if (value) {
        params.set("search", value);
      } else {
        params.delete("search");
      }

      goToParams(params);
    }, 350);
  }

  const category = searchParams.get("category") ?? "all";
  const rentalType = searchParams.get("rentalType") ?? "all";
  const priceRange = searchParams.get("priceRange") ?? "all";
  const availability = searchParams.get("availability") ?? "all";
  const sort = searchParams.get("sort") ?? "newest";

  return (
    <div className="rounded-xl bg-card p-4 shadow-lg shadow-brand-navy/5 ring-1 ring-foreground/10 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-orange/10 text-brand-orange">
            <SlidersHorizontal className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-heading text-base font-semibold text-brand-navy">
              Search and filter
            </h2>
            <p className="text-xs text-muted-foreground">
              Results update as you change an option.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="equipment-sort"
            className="text-xs font-semibold tracking-wider text-muted-foreground uppercase"
          >
            Sort by
          </label>
          <NativeSelect
            id="equipment-sort"
            value={sort}
            onChange={(event) => updateFilter("sort", event.target.value)}
            className="w-44"
          >
            {SORT_OPTIONS.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          value={searchValue}
          onChange={handleSearchChange}
          placeholder="Search by equipment name or location"
          aria-label="Search by equipment name or location"
          className="h-10 pl-9"
        />
      </div>

      <div className="mt-5 grid gap-6 border-t border-border/70 pt-5 sm:grid-cols-2 lg:grid-cols-4">
        <RadioFilter
          legend="Category"
          value={category}
          options={CATEGORY_OPTIONS}
          onChange={(value) => updateFilter("category", value)}
        />

        <RadioFilter
          legend="Rental type"
          value={rentalType}
          options={RENTAL_TYPE_OPTIONS}
          onChange={(value) => updateFilter("rentalType", value)}
        />

        <RadioFilter
          legend="Price range"
          value={priceRange}
          options={PRICE_RANGE_OPTIONS}
          onChange={(value) => updateFilter("priceRange", value)}
        />

        <RadioFilter
          legend="Availability"
          value={availability}
          options={AVAILABILITY_OPTIONS}
          onChange={(value) => updateFilter("availability", value)}
        />
      </div>
    </div>
  );
}
