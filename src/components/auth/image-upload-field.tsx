
"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";

type ImageUploadFieldProps = {
  onImageChange: (file: File | null) => void;
};

export function ImageUploadField({
  onImageChange,
}: ImageUploadFieldProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState("");

  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
    }

    const url = URL.createObjectURL(file);

    previewUrlRef.current = url;

    setPreviewUrl(url);
    setError("");

    onImageChange(file);
  };

  const handleRemove = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreviewUrl(null);
    setError("");
    onImageChange(null);
  };

  return (
    <div className="flex w-full flex-col gap-2">
      <label className="text-sm font-semibold text-brand-navy">
        Profile image
      </label>

      <div className="flex items-center gap-4">
        {previewUrl ? (
          <div className="relative size-20 shrink-0">
            <img
              src={previewUrl}
              alt="Profile preview"
              className="size-20 rounded-xl border border-gray-200 object-cover"
            />

            <button
              type="button"
              onClick={handleRemove}
              className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white shadow"
              aria-label="Remove image"
            >
              <X className="size-3.5" />
            </button>
          </div>
        ) : (
          <label className="flex size-20 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 transition hover:border-brand-orange hover:bg-orange-50">
            <ImagePlus className="size-6 text-gray-400" />

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleChange}
              className="hidden"
            />
          </label>
        )}

        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-brand-navy">
            {previewUrl ? "Change your photo" : "Upload your photo"}
          </p>

          <p className="text-xs text-muted-foreground">
            JPG, PNG or WEBP. Maximum 5MB.
          </p>

          {previewUrl && (
            <label className="mt-1 w-fit cursor-pointer text-xs font-semibold text-brand-orange hover:underline">
              Choose another image

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleChange}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
