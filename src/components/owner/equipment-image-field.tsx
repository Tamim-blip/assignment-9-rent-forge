"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

type EquipmentImageFieldProps = {
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
};

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Image picker for equipment listings.
 * Shows a 16:9 preview and validates the file before handing it to the page.
 */
export function EquipmentImageField({
  onFileChange,
  disabled = false,
}: EquipmentImageFieldProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  // Free the browser's temporary preview URL when the component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image must be smaller than 5MB.");
      event.target.value = "";
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const nextPreviewUrl = URL.createObjectURL(file);
    previewUrlRef.current = nextPreviewUrl;

    setPreviewUrl(nextPreviewUrl);
    setError("");
    onFileChange(file);
  }

  function handleRemove() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    // Clearing the input lets the same file be selected again.
    if (inputRef.current) {
      inputRef.current.value = "";
    }

    setPreviewUrl(null);
    setError("");
    onFileChange(null);
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <p className="text-sm font-medium text-foreground">Equipment image</p>

      {previewUrl ? (
        <div className="relative aspect-video w-full max-w-xl overflow-hidden rounded-xl border border-border bg-muted">
          {/* A blob URL preview cannot be optimized by next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Selected equipment preview"
            className="h-full w-full object-cover"
          />

          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            className="absolute top-2 right-2 rounded-full border border-border bg-background/90 p-1.5 text-brand-navy shadow-sm transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Remove equipment image"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <label
          className={
            disabled
              ? "flex aspect-video w-full max-w-xl cursor-not-allowed flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 text-center opacity-60"
              : "flex aspect-video w-full max-w-xl cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 text-center transition-colors hover:border-brand-orange hover:bg-brand-orange/5"
          }
        >
          <ImagePlus className="size-7 text-brand-orange" aria-hidden="true" />

          <span className="text-sm font-semibold text-brand-navy">
            Upload an equipment photo
          </span>

          <span className="text-xs text-muted-foreground">
            JPG, PNG or WEBP. Up to 5MB. A 16:9 photo looks best.
          </span>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleChange}
            disabled={disabled}
            className="hidden"
          />
        </label>
      )}

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
