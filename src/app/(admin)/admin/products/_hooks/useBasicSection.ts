"use client";
import { useEffect } from "react";
import { useWatch } from "react-hook-form";

import { useGetAdminCategoriesQuery } from "@/redux/apis/category.api";
import { toCategoryRows } from "@/redux/apis/types/category.types";
import type { UseFormReturn } from "react-hook-form";
import type { ProductCoreFormValues } from "../_schemas/product.schema";

export default function useBasicSection({
  form,
}: {
  form: UseFormReturn<ProductCoreFormValues>;
}) {
  const { data: categories, isLoading } = useGetAdminCategoriesQuery();
  const rows = categories ? toCategoryRows(categories) : [];
  const name = useWatch({ control: form.control, name: "name" });
  const parentCategoryId = useWatch({ control: form.control, name: "parentCategoryId" });
  const parentOptions = rows
    .filter((category) => category.depth === 0)
    .map((category) => ({
      value: category.id,
      label: category.name,
      disabled: !category.isActive,
    }));
  const subcategoryOptions = rows
    .filter((category) => category.parentId === parentCategoryId)
    .map((category) => ({
      value: category.id,
      label: category.name,
      disabled: !category.isActive,
    }));
  const hasActiveSubcategories = subcategoryOptions.some(
    (category) => !category.disabled,
  );

  useEffect(() => {
    if (!categories || !parentCategoryId) return;

    const categoryId = hasActiveSubcategories ? "" : parentCategoryId;
    if (form.getValues("categoryId") !== categoryId) {
      form.setValue("categoryId", categoryId, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [categories, form, hasActiveSubcategories, parentCategoryId]);

  const categoryHint = parentCategoryId
    ? hasActiveSubcategories
      ? "Choose the active subcategory where this product belongs."
      : "This category has no active subcategories; the product will be assigned directly to it."
    : "Choose a category first.";
  const parentChange = (value: string) => {
    form.setValue("parentCategoryId", value, {
      shouldDirty: true,
      shouldValidate: true,
    });
    const hasActiveChildren = rows.some(
      (category) => category.parentId === value && category.isActive,
    );
    form.setValue("categoryId", hasActiveChildren ? "" : value, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };
  const subcategoryOptionsWithPlaceholder = hasActiveSubcategories
    ? subcategoryOptions
    : parentCategoryId
      ? [
          {
            value: parentCategoryId,
            label:
              rows.find((category) => category.id === parentCategoryId)?.name ??
              "Selected category",
            disabled: true,
          },
        ]
      : [{ value: "__empty__", label: "Select a category first", disabled: true }];
  return {
    isLoading,
    name,
    parentCategoryId,
    parentOptions,
    subcategoryOptions,
    hasActiveSubcategories,
    categoryHint,
    parentChange,
    subcategoryOptionsWithPlaceholder,
  };
}
