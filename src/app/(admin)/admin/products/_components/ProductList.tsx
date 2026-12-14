"use client";

import { Button } from "@/components/ui/button";
import useProductList from "../_hooks/useProductList";

import { Plus } from "lucide-react";

import Card from "@/components/cms/card";
import Empty from "@/components/cms/empty";
import PageHeader from "@/components/cms/page-header";
import { apiErrorMessage } from "@/redux/api.utils";

import Pagination from "@/components/common/Pagination";
import InventoryTable from "./InventoryTable";
import ProductFilters from "./ProductFilters";
import ProductsTable from "./ProductsTable";
import { AdminTabsList, Tabs } from "@/components/ui/tabs";
const tabs = [
  { value: "products", label: "Products" },
  { value: "inventory", label: "Inventory" },
];
type Tab = "products" | "inventory";
export default function ProductList() {
  const {
    tab,
    setTab,
    page,
    setPage,
    setLimit,
    filters,
    updateFilters,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    products,
    meta,
    openProduct,
    createProduct,
  } = useProductList();

  return (
    <div>
      <PageHeader
        title="Products"
        description="Create products, manage variants, images, offers, and stock."
        crumbs={["Catalog", "Products"]}
        actions={
          <Button isAdmin variant="default" onClick={createProduct}>
            <Plus className="size-4" /> New product
          </Button>
        }
      />
      <Tabs
        value={tab}
        onValueChange={(value) => setTab(value as Tab)}
        className="group/tabs flex min-h-0 flex-1 flex-col"
      >
        <AdminTabsList
          items={tabs}
          value={tab}
          layoutId="products-tabs"
          className="mb-4 h-auto justify-start gap-0 border-b border-border p-0"
          triggerClassName="py-1"
        />
      </Tabs>
      <Card>
        <ProductFilters value={filters} onChange={updateFilters} />
        {isError ? (
          <Empty
            title="Products could not be loaded"
            description={apiErrorMessage(
              error,
              "Check the API connection and try again.",
            )}
            action={
              <Button isAdmin variant="default" onClick={() => void refetch()}>
                Try again
              </Button>
            }
          />
        ) : tab === "products" ? (
          <ProductsTable
            rows={products}
            isLoading={isLoading || isFetching}
            onEdit={openProduct}
            onCreate={createProduct}
          />
        ) : (
          <InventoryTable
            products={products}
            meta={meta}
            page={page}
            loading={isFetching}
            onPageChange={setPage}
          />
        )}
      </Card>
      {meta && (
        <Pagination
          isAdmin
          paginationInfo={meta}
          onPageChange={setPage}
          onItemsPerPageChange={(value) => {
            setLimit(value);
            setPage(1);
          }}
          itemsLabel="products"
        />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "inline-flex h-7 items-center rounded bg-primary px-3 text-xs font-medium text-primary-foreground"
          : "inline-flex h-7 items-center rounded px-3 text-xs font-medium text-muted-foreground hover:bg-muted"
      }
    >
      {children}
    </button>
  );
}
