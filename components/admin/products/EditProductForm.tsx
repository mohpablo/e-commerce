"use client";

import { useActionState, useState } from "react";

import { LoaderCircle, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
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

import { updateProductAction } from "@/app/actions/product.action";

import type { ProductActionState } from "@/app/actions/product.action";

import type { Category } from "@/types/category.type";
import type { AdminProductEditData } from "@/types/product.type";

import { ProductImageManager } from "./ProductImageManager";

type EditProductFormProps = {
  product: AdminProductEditData;
  categories: Category[];
};

const initialState: ProductActionState = {};

export function EditProductForm({ product, categories }: EditProductFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProductAction,
    initialState,
  );

  const [categoryId, setCategoryId] = useState(product.categoryId);

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
      {/* Product Information */}
      <form action={formAction} className="space-y-6">
        <input type="hidden" name="productId" value={product.id} />

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>

            <CardDescription>
              Update the main information customers see about this product.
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
                    defaultValue={product.name}
                    placeholder="Product name"
                    maxLength={120}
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
                    defaultValue={product.slug}
                    placeholder="product-slug"
                    maxLength={160}
                    aria-invalid={!!state.errors?.slug}
                  />

                  <FieldDescription>Used in your product URL.</FieldDescription>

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
                  defaultValue={product.description ?? ""}
                  placeholder="Describe your product..."
                  rows={6}
                  maxLength={3000}
                  className="resize-y"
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

                <input type="hidden" name="categoryId" value={categoryId} />

                <Select
                  value={categoryId}
                  onValueChange={(value) => {
                    setCategoryId(value ?? "");
                  }}
                  items={categories.map((category) => ({
                    label: category.name,
                    value: category.id,
                  }))}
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
              Manage the product price and available stock.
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
                  defaultValue={String(product.price)}
                  placeholder="0.00"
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
                  defaultValue={String(product.stock)}
                  placeholder="0"
                  aria-invalid={!!state.errors?.stock}
                />

                <FieldDescription>Available inventory units.</FieldDescription>

                {state.errors?.stock && (
                  <FieldError>{state.errors.stock[0]}</FieldError>
                )}
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        {/* Feedback */}
        {state.success && state.message && (
          <div
            role="status"
            className="rounded-lg border border-green-500/30 bg-green-500/5 px-4 py-3 text-sm text-green-700 dark:text-green-400"
          >
            {state.message}
          </div>
        )}

        {(state.errors?._form ||
          state.errors?.auth ||
          state.errors?.productId) && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {state.errors._form?.[0] ??
              state.errors.auth?.[0] ??
              state.errors.productId?.[0]}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() => window.history.back()}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <LoaderCircle className="animate-spin" data-icon="inline-start" />
            ) : (
              <Save data-icon="inline-start" />
            )}

            {isPending ? "Saving Changes..." : "Save Changes"}
          </Button>
        </div>
      </form>

      {/* Image Management */}
      <ProductImageManager product={product} />
    </div>
  );
}
