import {
  addProductImagesAction,
  createProductImageUploadUrlAction,
} from "@/app/actions/product.action";
import {
  ALLOWED_PRODUCT_IMAGE_TYPES,
  MAX_PRODUCT_IMAGES,
} from "@/constants/product";
import { getFirstError } from "@/helpers/errors";

export const productImageAccept = ALLOWED_PRODUCT_IMAGE_TYPES.join(",");
const maxFileSize = 5 * 1024 * 1024;

export function validateProductImageSelection(
  files: readonly File[],
  existingCount: number,
): string | undefined {
  if (existingCount + files.length > MAX_PRODUCT_IMAGES) {
    return `A product can have up to ${MAX_PRODUCT_IMAGES} images.`;
  }

  for (const file of files) {
    if (!ALLOWED_PRODUCT_IMAGE_TYPES.some((type) => type === file.type)) {
      return `${file.name} has an unsupported format.`;
    }

    if (file.size > maxFileSize) {
      return `${file.name} exceeds the 5 MB limit.`;
    }
  }
}

export type ProductImageUploadResult =
  | { fileName: string; status: "saved" }
  | { fileName: string; status: "failed"; message: string };

async function uploadProductImage(
  productId: string,
  file: File,
  alt: string | null,
): Promise<ProductImageUploadResult> {
  let fallback = "Could not prepare the upload.";
  const fail = (message = fallback): ProductImageUploadResult => ({
    fileName: file.name,
    status: "failed",
    message,
  });

  try {
    const upload = await createProductImageUploadUrlAction(
      productId,
      file.type,
    );
    if (!upload.success) return fail(getFirstError(upload.errors));

    fallback = "Could not complete the upload to storage.";
    const response = await fetch(upload.data.url, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!response.ok) return fail();

    fallback =
      "Uploaded to storage, but could not confirm it was added to the product.";
    const saved = await addProductImagesAction(productId, [
      { key: upload.data.key, alt },
    ]);
    if (!saved.success) {
      const detail = getFirstError(saved.errors);
      return fail(detail ? `${fallback} ${detail}` : fallback);
    }

    return { fileName: file.name, status: "saved" };
  } catch {
    return fail();
  }
}

export async function uploadProductImages(
  productId: string,
  files: readonly File[],
  alt: string | null,
): Promise<ProductImageUploadResult[]> {
  const results: ProductImageUploadResult[] = [];

  // Register each successful file in selection order, even when another file fails.
  for (const file of files) {
    results.push(await uploadProductImage(productId, file, alt));
  }

  return results;
}
