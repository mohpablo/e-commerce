"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { LoaderCircle, Plus } from "lucide-react";

import {
  createProductAction,
  createProductImageUploadUrlAction,
  addProductImagesAction,
} from "@/app/actions/product.action";

import type { CreateProductActionState } from "@/app/actions/product.action";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { ProductImagePicker } from "./ProductImagePicker";

import type { Category } from "@/types/category.type";

type CreateProductFormProps = {
  categories: Category[];
};

const initialState: CreateProductActionState = {};

export function CreateProductForm({ categories }: CreateProductFormProps) {
  const router = useRouter();

  const [state, formAction, isPending] = useActionState(
    createProductAction,
    initialState,
  );

  const [categoryId, setCategoryId] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);

  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const startedProductId = useRef<string | null>(null);

  useEffect(() => {
    const productId = state.productId;

    if (!state.success || !productId) return;

    const createdProductId = productId;

    // Prevent duplicate uploads during re-renders.
    if (startedProductId.current === createdProductId) return;

    startedProductId.current = createdProductId;

    async function uploadImages() {
      if (selectedImages.length === 0) {
        router.replace(`/admin/products/${createdProductId}/edit`);
        return;
      }

      setIsUploadingImages(true);
      setUploadError(null);

      try {
        for (const file of selectedImages) {
          // 1. Generate a presigned upload URL.
          const upload = await createProductImageUploadUrlAction(
            createdProductId,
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

          // 3. Register image in PostgreSQL.
          const saved = await addProductImagesAction(createdProductId, [
            {
              key: upload.data.key,
              alt: null,
            },
          ]);

          if (!saved.success) {
            throw new Error(
              Object.values(saved.errors ?? {}).flat()[0] ??
                `Failed to save ${file.name}.`,
            );
          }
        }

        // All images uploaded successfully.
        router.replace(`/admin/products/${createdProductId}/edit`);
        router.refresh();
      } catch (error) {
        console.error("Product image upload failed:", error);

        setUploadError(
          error instanceof Error
            ? error.message
            : "Some images could not be uploaded.",
        );
      } finally {
        setIsUploadingImages(false);
      }
    }

    void uploadImages();
  }, [state.success, state.productId, selectedImages, router]);

  const isLocked = isPending || isUploadingImages || !!state.productId;

  // ====================================================
  // UI
  // ====================================================

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      <form action={formAction} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>

            <CardDescription>
              Enter the main information customers will see about this product.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <FieldGroup className="gap-5">
              <div className="grid gap-5 md:grid-cols-2">
                {/* Name */}
                <Field data-invalid={!!state.errors?.name}>
                  <FieldLabel htmlFor="name">Product Name</FieldLabel>

                  <Input
                    id="name"
                    name="name"
                    placeholder="Product name"
                    maxLength={120}
                    required
                    disabled={isLocked}
                    aria-invalid={!!state.errors?.name}
                  />

                  {state.errors?.name && (
                    <FieldError>{state.errors.name[0]}</FieldError>
                  )}
                </Field>

                {/* Slug */}
                <Field data-invalid={!!state.errors?.slug}>
                  <FieldLabel htmlFor="slug">Product Slug</FieldLabel>

                  <Input
                    id="slug"
                    name="slug"
                    placeholder="product-slug"
                    maxLength={160}
                    required
                    disabled={isLocked}
                    aria-invalid={!!state.errors?.slug}
                  />

                  <FieldDescription>Used in the product URL.</FieldDescription>

                  {state.errors?.slug && (
                    <FieldError>{state.errors.slug[0]}</FieldError>
                  )}
                </Field>
              </div>

              {/* Description */}
              <Field data-invalid={!!state.errors?.description}>
                <FieldLabel htmlFor="description">Description</FieldLabel>

                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe your product..."
                  rows={6}
                  maxLength={3000}
                  className="resize-y"
                  disabled={isLocked}
                  aria-invalid={!!state.errors?.description}
                />

                <FieldDescription>
                  Provide useful information about your product.
                </FieldDescription>

                {state.errors?.description && (
                  <FieldError>{state.errors.description[0]}</FieldError>
                )}
              </Field>

              {/* Category */}
              <Field data-invalid={!!state.errors?.categoryId}>
                <FieldLabel htmlFor="category">Category</FieldLabel>

                <input
                  type="hidden"
                  name="categoryId"
                  value={categoryId}
                  required
                />

                <Select
                  value={categoryId}
                  onValueChange={(value) => setCategoryId(value ?? "")}
                  items={categories.map((category) => ({
                    label: category.name,
                    value: category.id,
                  }))}
                  disabled={isLocked}
                >
                  <SelectTrigger
                    id="category"
                    className="w-full"
                    aria-invalid={!!state.errors?.categoryId}
                  >
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>

                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {state.errors?.categoryId && (
                  <FieldError>{state.errors.categoryId[0]}</FieldError>
                )}
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Pricing and Inventory */}
        <Card>
          <CardHeader>
            <CardTitle>Pricing and Inventory</CardTitle>

            <CardDescription>
              Set the selling price and initial stock quantity.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <FieldGroup className="grid gap-5 md:grid-cols-2">
              {/* Price */}
              <Field data-invalid={!!state.errors?.price}>
                <FieldLabel htmlFor="price">Price (EGP)</FieldLabel>

                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  required
                  disabled={isLocked}
                  aria-invalid={!!state.errors?.price}
                />

                {state.errors?.price && (
                  <FieldError>{state.errors.price[0]}</FieldError>
                )}
              </Field>

              {/* Stock */}
              <Field data-invalid={!!state.errors?.stock}>
                <FieldLabel htmlFor="stock">Stock Quantity</FieldLabel>

                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue="0"
                  required
                  disabled={isLocked}
                  aria-invalid={!!state.errors?.stock}
                />

                <FieldDescription>
                  Initial available inventory units.
                </FieldDescription>

                {state.errors?.stock && (
                  <FieldError>{state.errors.stock[0]}</FieldError>
                )}
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Form Feedback */}
        {state.errors && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {state.errors._form?.[0] ??
              state.errors.auth?.[0] ??
              Object.values(state.errors).flat()[0]}
          </div>
        )}

        {/* Upload Status */}
        {isUploadingImages && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-lg border p-4 text-sm"
          >
            <LoaderCircle className="size-5 animate-spin text-muted-foreground" />

            <div>
              <p className="font-medium">Uploading product images</p>

              <p className="text-xs text-muted-foreground">
                Please keep this page open while your images are uploaded.
              </p>
            </div>
          </div>
        )}

        {uploadError && (
          <div
            role="alert"
            className="space-y-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
          >
            <p className="text-sm text-destructive">
              Product created, but image uploading was unsuccessful:{" "}
              {uploadError}
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                router.push(`/admin/products/${state.productId}/edit`);
              }}
            >
              Continue to Edit Product
            </Button>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Link
            href="/admin/products"
            className={buttonVariants({
              variant: "outline",
            })}
          >
            Cancel
          </Link>

          <Button type="submit" disabled={isLocked || !categoryId}>
            {isPending || isUploadingImages ? (
              <LoaderCircle className="animate-spin" data-icon="inline-start" />
            ) : (
              <Plus data-icon="inline-start" />
            )}

            {isPending
              ? "Creating Product..."
              : isUploadingImages
                ? "Uploading Images..."
                : "Create Product"}
          </Button>
        </div>
      </form>

      {/* Product Images */}
      <ProductImagePicker
        files={selectedImages}
        onFilesChange={setSelectedImages}
        disabled={isLocked}
      />
    </div>
  );
}
