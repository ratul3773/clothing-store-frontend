"use client";

import { Button } from "@/components/ui/button";
import useProductEditor from "../_hooks/useProductEditor";

import Empty from "@/components/cms/empty";
import { apiErrorMessage } from "@/redux/api.utils";

import ProductCreateForm from "./ProductCreateForm";
import ProductDetailSkeleton from "./ProductDetailSkeleton";
import ProductEditForm from "./ProductEditForm";

export default function ProductForm({ productId }: { productId?: string }) {
  if (!productId) return <ProductCreateForm />;
  return <ProductEditor productId={productId} />;
}

function ProductEditor({ productId }: { productId: string }) {
  const { router, data, isLoading, isError, error, refetch } = useProductEditor({
    productId,
  });

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !data) {
    return (
      <Empty
        title="Product not found"
        description={apiErrorMessage(
          error,
          "It may have been deleted, or the API is unavailable.",
        )}
        action={
          <div className="flex gap-2">
            <Button
              isAdmin
              variant="outline"
              onClick={() => router.push("/admin/products")}
            >
              Back to products
            </Button>
            <Button isAdmin variant="default" onClick={() => void refetch()}>
              Try again
            </Button>
          </div>
        }
      />
    );
  }

  return (
    <ProductEditForm
      key={data.id}
      product={data}
      reload={async () => {
        const result = await refetch();
        if (result.data) return result.data;
        throw result.error ?? new Error("The product could not be reloaded.");
      }}
    />
  );
}
