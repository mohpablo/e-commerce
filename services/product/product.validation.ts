import { z } from "zod";

export const updateProductSchema = z.object({
  productId: z.string().min(1, "Product ID is required"),

  name: z.string().trim().min(2, "Name is too short").max(120),

  slug: z
    .string()
    .trim()
    .min(2, "Slug is too short")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, "Invalid product slug")
    .transform((value) => value.toLowerCase()),

  description: z
    .string()
    .trim()
    .max(3000)
    .transform((value) => value || null),

  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .transform(Number)
    .pipe(z.number().finite().positive()),

  stock: z
    .string()
    .trim()
    .min(1, "Stock is required")
    .transform(Number)
    .pipe(z.number().int().min(0)),

  categoryId: z.string().min(1, "Category is required"),
});

export const uploadProductImageSchema = z.object({
  productId: z.string().min(1),

  contentType: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
});

export const addProductImagesSchema = z.object({
  productId: z.string().min(1),

  images: z
    .array(
      z.object({
        key: z.string().min(1).max(500),
        alt: z.string().trim().max(200).nullable().optional(),
      }),
    )
    .min(1)
    .max(10),
});

export const removeProductImageSchema = z.object({
  productId: z.string().min(1),
  imageId: z.string().min(1),
});

export const reorderProductImagesSchema = z.object({
  productId: z.string().min(1),
  images: z
    .array(
      z.object({
        id: z.string().min(1),
        position: z.number().int().min(0),
      }),
    )
    .min(1)
    .max(10)
    .superRefine((images, ctx) => {
      const ids = new Set(images.map((image) => image.id));
      const positions = new Set(images.map((image) => image.position));

      if (ids.size !== images.length) {
        ctx.addIssue({
          code: "custom",
          message: "Duplicate image IDs",
        });
      }

      if (positions.size !== images.length) {
        ctx.addIssue({
          code: "custom",
          message: "Duplicate image positions",
        });
      }
    }),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(120),

  slug: z
    .string()
    .trim()
    .min(2, "Slug is too short")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, "Invalid product slug")
    .transform((value) => value.toLowerCase()),

  description: z
    .string()
    .trim()
    .max(3000)
    .transform((value) => value || null),

  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .transform(Number)
    .pipe(z.number().finite().positive()),

  stock: z
    .string()
    .trim()
    .min(1, "Stock is required")
    .transform(Number)
    .pipe(z.number().int().min(0)),

  categoryId: z.string().min(1, "Category is required"),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export type UploadProductImageInput = z.infer<typeof uploadProductImageSchema>;

export type AddProductImagesInput = z.infer<typeof addProductImagesSchema>;

export type RemoveProductImageInput = z.infer<typeof removeProductImageSchema>;

export type ReorderProductImagesInput = z.infer<
  typeof reorderProductImagesSchema
>;
