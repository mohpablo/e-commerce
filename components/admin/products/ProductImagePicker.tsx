"use client";

import { useState } from "react";
import type { ChangeEvent } from "react";

import { FileImage, ImagePlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ProductImagePickerProps = {
  files: File[];
  onFilesChange: (files: File[]) => void;
  disabled?: boolean;
};

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export function ProductImagePicker({
  files,
  onFilesChange,
  disabled = false,
}: ProductImagePickerProps) {
  const [error, setError] = useState<string | null>(null);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files ?? []);

    event.currentTarget.value = "";

    if (!selectedFiles.length) return;

    setError(null);

    if (files.length + selectedFiles.length > MAX_IMAGES) {
      setError(`You can select up to ${MAX_IMAGES} images.`);
      return;
    }

    for (const file of selectedFiles) {
      if (!allowedImageTypes.includes(file.type)) {
        setError(`${file.name} has an unsupported format.`);
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 5 MB limit.`);
        return;
      }
    }

    onFilesChange([...files, ...selectedFiles]);
  }

  function handleRemove(index: number) {
    onFilesChange(files.filter((_, i) => i !== index));
    setError(null);
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Product Images</CardTitle>

            <CardDescription className="mt-1">
              Select images to upload when creating this product.
            </CardDescription>
          </div>

          <span className="text-xs text-muted-foreground">
            {files.length}/{MAX_IMAGES}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <input
          id="product-images"
          type="file"
          accept={allowedImageTypes.join(",")}
          multiple
          disabled={disabled || files.length >= MAX_IMAGES}
          onChange={handleFileChange}
          className="hidden"
        />

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={disabled || files.length >= MAX_IMAGES}
          onClick={() => {
            document.getElementById("product-images")?.click();
          }}
        >
          <ImagePlus data-icon="inline-start" />
          Select Images
        </Button>

        <p className="text-xs text-muted-foreground">
          JPEG, PNG, WebP or AVIF. Maximum 5 MB per image.
        </p>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        {files.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-8 text-center">
            <div className="rounded-full bg-muted p-3">
              <ImagePlus className="size-6 text-muted-foreground" />
            </div>

            <div>
              <p className="text-sm font-medium">No Images Selected</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Select images from your device to add to this product.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${file.lastModified}-${index}`}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted">
                  <FileImage className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>

                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>

                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  disabled={disabled}
                  aria-label={`Remove ${file.name}`}
                  onClick={() => handleRemove(index)}
                >
                  <X />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
