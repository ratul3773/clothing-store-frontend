"use client";

import { Button } from "@/components/ui/button";
import useProductFilters, { type Props } from "../_hooks/useProductFilters";

import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";
import Select from "@/components/ui/select";
import Toolbar from "@/components/cms/toolbar";

import { SORT_OPTIONS, STATUS_OPTIONS } from "../_constants/products.constants";
import {
  defaultProductFilters,
  type ProductFilters as Filters,
} from "../_types/products.types";

export default function ProductFilters({ value, onChange }: Props) {
  const { rows, set, dirty } = useProductFilters({ value, onChange });

  return (
    <Toolbar>
      <div className="relative min-w-52 flex-1">
        <Search className="pointer-events-none absolute left-2.5 top-3 size-4 text-muted-foreground" />
        <Input isAdmin
          className="pl-8"
          placeholder="Search name, code, or slug"
          value={value.q}
          onChange={(event) => set({ q: event.target.value })}
          aria-label="Search products"
        />
      </div>

      <Select
        className="w-auto min-w-40"
        value={value.categoryId}
        onChange={(categoryId) => set({ categoryId })}
        label="Filter by category"
        isAdmin
        options={[
          { value: "", label: "All categories" },
          ...rows.map((category) => ({
            value: category.id,
            label: `${"— ".repeat(category.depth)}${category.name}`,
          })),
        ]}
      />

      <Select
        className="w-auto"
        value={value.status}
        onChange={(status) => set({ status: status as Filters["status"] })}
        label="Filter by status"
        isAdmin
        options={[
          { value: "", label: "All statuses" },
          ...STATUS_OPTIONS.map((option) => ({
            value: option.value,
            label: option.label,
          })),
        ]}
      />

      <Select
        className="w-auto"
        value={value.inStock}
        onChange={(inStock) => set({ inStock: inStock as Filters["inStock"] })}
        label="Filter by stock"
        isAdmin
        options={[
          { value: "", label: "Any stock" },
          { value: "true", label: "In stock" },
          { value: "false", label: "Out of stock" },
        ]}
      />

      <Select
        className="w-auto"
        value={value.sort}
        onChange={(sort) => set({ sort: sort as Filters["sort"] })}
        label="Sort products"
        isAdmin
        options={SORT_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
      />

      {dirty && (
        <Button isAdmin variant="ghost" onClick={() => onChange(defaultProductFilters)}>
          Reset
        </Button>
      )}
    </Toolbar>
  );
}
