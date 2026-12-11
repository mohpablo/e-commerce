"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  LoaderCircle,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  addProductImagesAction,
  createProductImageUploadUrlAction,
  removeProductImageAction,
  reorderProductImagesAction,
} from "@/app/actions/product.action";

import type { AdminProductEditData } from "@/types/product.type";

type ProductImageManagerProps = {
  product: AdminProductEditData;
};

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export function ProductImageManager({ product }: ProductImageManagerProps) {
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isBusy, setIsBusy] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const images = product.images;

  // ====================================================
  // Upload Images
  // ====================================================

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);

    event.currentTarget.value = "";

    if (!files.length || isBusy) return;

    setFeedback(null);

    if (images.length + files.length > MAX_IMAGES) {
      setFeedback({
        type: "error",
        message: `You can add up to ${MAX_IMAGES} images per product.`,
      });

      return;
    }

    for (const file of files) {
      if (!allowedImageTypes.includes(file.type)) {
        setFeedback({
          type: "error",
          message: `${file.name} has an unsupported format.`,
        });

        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setFeedback({
          type: "error",
          message: `${file.name} exceeds the 5 MB upload limit.`,
        });

        return;
      }
    }

    setIsBusy(true);

    let uploadedCount = 0;

    try {
      for (const file of files) {
        // 1. Generate a presigned upload URL.
        const upload = await createProductImageUploadUrlAction(
          product.id,
          file.type,
        );

        if (!upload.success) {
          throw new Error(
            Object.values(upload.errors).flat()[0] ??
              "Failed to generate upload URL.",
          );
        }

        // 2. Upload directly to Neon Object Storage.
        const response = await fetch(upload.data.url, {
          method: "PUT",
          headers: {
            "Content-Type": file.type,
          },
          body: file,
        });

        if (!response.ok) {
          throw new Error(`Failed to upload ${file.name}.`);
        }

        // 3. Register the uploaded image in PostgreSQL.
        const saved = await addProductImagesAction(product.id, [
          {
            key: upload.data.key,
            alt: product.name,
          },
        ]);

        if (!saved.success) {
          throw new Error(
            Object.values(saved.errors ?? {}).flat()[0] ??
              "Failed to save uploaded image.",
          );
        }

        uploadedCount++;
      }

      setFeedback({
        type: "success",
        message: `${uploadedCount} image${uploadedCount > 1 ? "s" : ""} uploaded successfully.`,
      });

      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to upload images.",
      });

      if (uploadedCount > 0) {
        router.refresh();
      }
    } finally {
      setIsBusy(false);
    }
  }

  // ====================================================
  // Remove Image
  // ====================================================

  async function handleRemove(imageId: string) {
    if (isBusy) return;

    if (!window.confirm("Are you sure you want to remove this image?")) {
      return;
    }

    setIsBusy(true);
    setFeedback(null);

    try {
      const result = await removeProductImageAction(product.id, imageId);

      if (!result.success) {
        throw new Error(
          Object.values(result.errors ?? {}).flat()[0] ??
            "Failed to remove image.",
        );
      }

      setFeedback({
        type: "success",
        message: "Image removed successfully.",
      });

      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to remove image.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  // ====================================================
  // Reorder Images
  // ====================================================

  async function handleReorder(currentIndex: number, direction: -1 | 1) {
    if (isBusy) return;

    const nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= images.length) {
      return;
    }

    const reordered = [...images];

    [reordered[currentIndex], reordered[nextIndex]] = [
      reordered[nextIndex],
      reordered[currentIndex],
    ];

    const updatedImages = reordered.map((image, position) => ({
      id: image.id,
      position,
    }));

    setIsBusy(true);
    setFeedback(null);

    try {
      const result = await reorderProductImagesAction(
        product.id,
        updatedImages,
      );

      if (!result.success) {
        throw new Error(
          Object.values(result.errors ?? {}).flat()[0] ??
            "Failed to reorder images.",
        );
      }

      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : "Failed to reorder images.",
      });
    } finally {
      setIsBusy(false);
    }
  }

  // ====================================================
  // UI
  // ====================================================

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Product Images</CardTitle>

            <CardDescription className="mt-1">
              Manage your product gallery.
            </CardDescription>
          </div>

          <span className="text-xs text-muted-foreground">
            {images.length}/{MAX_IMAGES}
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Upload */}
        <input
          ref={fileInputRef}
          type="file"
          accept={allowedImageTypes.join(",")}
          multiple
          className="hidden"
          disabled={isBusy || images.length >= MAX_IMAGES}
          onChange={handleUpload}
        />

        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={isBusy || images.length >= MAX_IMAGES}
          onClick={() => fileInputRef.current?.click()}
        >
          {isBusy ? (
            <LoaderCircle className="animate-spin" data-icon="inline-start" />
          ) : (
            <ImagePlus data-icon="inline-start" />
          )}

          {isBusy ? "Processing..." : "Upload Images"}
        </Button>

        <p className="text-xs text-muted-foreground">
          JPEG, PNG, WebP or AVIF. Maximum 5 MB per image.
        </p>

        {/* Feedback */}
        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={
              feedback.type === "error"
                ? "rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
                : "rounded-md border border-green-500/30 bg-green-500/5 p-3 text-xs text-green-700 dark:text-green-400"
            }
          >
            {feedback.message}
          </div>
        )}

        {/* Empty State */}
        {images.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-8 text-center">
            <div className="rounded-full bg-muted p-3">
              <ImagePlus className="size-6 text-muted-foreground" />
            </div>

            <div>
              <p className="text-sm font-medium">No Product Images</p>

              <p className="mt-1 text-xs text-muted-foreground">
                Upload images to display this product in your store.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {images.map((image, index) => (
              <div
                key={image.id}
                className="min-w-0 overflow-hidden rounded-lg border"
              >
                {/* Image Preview */}
                <div className="relative aspect-square bg-muted">
                  <Image
                    src={image.url}
                    alt={image.alt ?? product.name}
                    fill
                    sizes="(max-width: 1280px) 50vw, 180px"
                    className="object-cover"
                  />

                  {index === 0 && (
                    <span className="absolute left-2 top-2 rounded-md bg-background/90 px-2 py-1 text-[10px] font-medium shadow-sm">
                      Main Image
                    </span>
                  )}
                </div>

                {/* Image Controls */}
                <div className="flex items-center justify-between gap-1 p-2">
                  <span className="truncate text-xs text-muted-foreground">
                    Image {index + 1}
                  </span>

                  <div className="flex shrink-0 items-center">
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      disabled={isBusy || index === 0}
                      aria-label={`Move image ${index + 1} up`}
                      onClick={() => handleReorder(index, -1)}
                    >
                      <ArrowUp />
                    </Button>

                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      disabled={isBusy || index === images.length - 1}
                      aria-label={`Move image ${index + 1} down`}
                      onClick={() => handleReorder(index, 1)}
                    >
                      <ArrowDown />
                    </Button>

                    <Button
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      className="text-muted-foreground hover:text-destructive"
                      disabled={isBusy}
                      aria-label={`Remove image ${index + 1}`}
                      onClick={() => handleRemove(image.id)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          The first image is used as the main product image. Use the arrows to
          change the order.
        </p>
      </CardContent>
    </Card>
  );
}
