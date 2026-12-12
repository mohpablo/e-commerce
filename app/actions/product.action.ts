"use server";

import type { ValidationErrors } from "@/types/ServiceResult";

import { revalidatePath } from "next/cache";

import { authorizeAdmin } from "@/lib/admin";

import {
  updateProduct,
  createProductImageUploadUrl,
  addProductImages,
  removeProductImage,
  reorderProductImages,
  createProduct,
  setProductArchived,
} from "@/services/product/product.service";

import { ProductImageInput, ProductImagePosition } from "@/types/product.type";


export type ProductActionState = {
  success?: boolean;
  message?: string;
  errors?: ValidationErrors;
};

export type CreateProductActionState = ProductActionState & {
  productId?: string;
};

type ProductImageUploadResult =
  | {
      success: true;
      data: {
        key: string;
        url: string;
      };
    }
  | {
      success: false;
      errors: ValidationErrors;
    };

function actionError(message: string): ProductActionState {
  return {
    success: false,
    errors: {
      _form: [message],
    },
  };
}

async function getAdminError(): Promise<ProductActionState | null> {
  const authorization = await authorizeAdmin();

  if (!authorization.authorized) {
    return {
      success: false,
      errors: authorization.errors,
    };
  }

  return null;
}

function refreshProduct(productId: string) {
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}/edit`);
  revalidatePath("/", "layout");
}

export async function updateProductAction(
  _prevState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  try {
    const authError = await getAdminError();

    if (authError) {
      return authError;
    }

    const formValues = Object.fromEntries(formData.entries());
    const productId = String(formValues.productId ?? "");

    const result = await updateProduct(productId, formValues);

    if (!result.success) {
      return {
        success: false,
        errors: result.errors,
      };
    }

    refreshProduct(productId);

    return {
      success: true,
      message: "Product updated successfully.",
    };
  } catch (error) {
    console.error("Update product action failed:", error);
    return actionError("Something went wrong while updating the product.");
  }
}

export async function createProductImageUploadUrlAction(
  productId: string,
  contentType: string,
): Promise<ProductImageUploadResult> {
  try {
    const authError = await getAdminError();

    if (authError) {
      return {
        success: false,
        errors: authError.errors ?? {},
      };
    }

    const result = await createProductImageUploadUrl(productId, contentType);

    if (!result.success) {
      return {
        success: false,
        errors: result.errors,
      };
    }

    if (!result.data) {
      return {
        success: false,
        errors: {
          _form: ["Failed to generate the image upload URL."],
        },
      };
    }

    return {
      success: true,
      data: result.data,
    };
  } catch (error) {
    console.error("Create image upload URL action failed:", error);

    return {
      success: false,
      errors: {
        _form: ["Something went wrong while preparing the image upload."],
      },
    };
  }
}

export async function addProductImagesAction(
  productId: string,
  images: ProductImageInput[],
): Promise<ProductActionState> {
  try {
    const authError = await getAdminError();

    if (authError) {
      return authError;
    }

    const result = await addProductImages(productId, images);

    if (!result.success) {
      return {
        success: false,
        errors: result.errors,
      };
    }

    refreshProduct(productId);

    return {
      success: true,
      message: "Product images added successfully.",
    };
  } catch (error) {
    console.error("Add product images action failed:", error);
    return actionError("Something went wrong while adding the images.");
  }
}

export async function removeProductImageAction(
  productId: string,
  imageId: string,
): Promise<ProductActionState> {
  try {
    const authError = await getAdminError();

    if (authError) {
      return authError;
    }

    const result = await removeProductImage(productId, imageId);

    if (!result.success) {
      return {
        success: false,
        errors: result.errors,
      };
    }

    refreshProduct(productId);

    return {
      success: true,
      message: "Product image removed successfully.",
    };
  } catch (error) {
    console.error("Remove product image action failed:", error);
    return actionError("Something went wrong while removing the image.");
  }
}

export async function reorderProductImagesAction(
  productId: string,
  images: ProductImagePosition[],
): Promise<ProductActionState> {
  try {
    const authError = await getAdminError();

    if (authError) {
      return authError;
    }

    const result = await reorderProductImages(productId, images);

    if (!result.success) {
      return {
        success: false,
        errors: result.errors,
      };
    }

    refreshProduct(productId);

    return {
      success: true,
      message: "Product images reordered successfully.",
    };
  } catch (error) {
    console.error("Reorder product images action failed:", error);
    return actionError("Something went wrong while reordering the images.");
  }
}

export async function createProductAction(
  _prevState: CreateProductActionState,
  formData: FormData,
): Promise<CreateProductActionState> {
  try {
    const auth = await authorizeAdmin();

    if (!auth.authorized) {
      return { errors: auth.errors };
    }

    const result = await createProduct(Object.fromEntries(formData.entries()));

    if (!result.success) {
      return {
        success: false,
        errors: result.errors,
      };
    }

    const productId = result.data?.id;

    if (!productId) {
      return {
        errors: {
          _form: ["Failed to retrieve the created product ID."],
        },
      };
    }

    revalidatePath("/admin/products");
    revalidatePath("/", "layout");

    return {
      success: true,
      message: "Product created successfully.",
      productId,
    };
  } catch (error) {
    console.error("Create product action failed:", error);

    return {
      errors: {
        _form: ["Something went wrong while creating the product."],
      },
    };
  }
}

export async function setProductArchivedAction(
  input: unknown,
): Promise<ProductActionState> {
  try {
    const authError = await getAdminError();
    if (authError) return authError;

    const result = await setProductArchived(input);
    if (!result.success) return { success: false, errors: result.errors };
    if (!result.data) return actionError("Unable to update the product status.");

    refreshProduct(result.data.productId);
    revalidatePath("/admin");
    return { success: true, message: "Product status updated." };
  } catch (error) {
    console.error("Update product status failed:", error);
    return actionError(
      "Unable to update the product status. Refresh the table before trying again.",
    );
  }
}
