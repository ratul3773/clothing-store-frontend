"use client";

import type { Product } from "@/data/catalog";
import ProductReviewsSection from "./ProductReviewsSection";

export default function ProductReviews({ p }: { p: Product }) {
  return (
    <ProductReviewsSection
      productId={p.id}
      kind={p.type === "COMBO" ? "combo" : "product"}
    />
  );
}
