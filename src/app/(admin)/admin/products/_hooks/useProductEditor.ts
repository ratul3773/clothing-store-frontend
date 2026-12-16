"use client";
import { useRouter } from "next/navigation";
import { useGetAdminProductQuery } from "@/redux/apis/product.api";

export default function useProductEditor({ productId }: { productId: string }) {
  const router = useRouter();
  const { data, isLoading, isError, error, refetch } = useGetAdminProductQuery({
    id: productId,
  });
  return { router, data, isLoading, isError, error, refetch };
}
