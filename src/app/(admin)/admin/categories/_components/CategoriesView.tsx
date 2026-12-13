"use client";

import { Button } from "@/components/ui/button";
import useCategoriesView from "../_hooks/useCategoriesView";

import { Plus, Search } from "lucide-react";

import Card from "@/components/cms/card";
import Empty from "@/components/cms/empty";
import { Input } from "@/components/ui/input";
import PageHeader from "@/components/cms/page-header";
import Toolbar from "@/components/cms/toolbar";
import { apiErrorMessage } from "@/redux/api.utils";

import CategoriesTable from "./CategoriesTable";
import CategoryModal from "./CategoryModal";

export default function CategoriesView() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    query,
    setQuery,
    modal,
    setModal,
    selectedId,
    setSelectedId,
    rows,
    editing,
    filtered,
    openEdit,
    openCreate,
  } = useCategoriesView();

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organise products into a nested catalogue. Deleting a category with products archives it instead."
        crumbs={["Catalog", "Categories"]}
        actions={
          <Button isAdmin variant="default" onClick={openCreate}>
            <Plus className="size-4" /> New category
          </Button>
        }
      />

      <Card>
        <Toolbar>
          <div className="relative min-w-52 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-muted-foreground" />
            <Input
              isAdmin
              className="pl-8"
              placeholder="Search categories"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search categories"
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {rows.length} categor{rows.length === 1 ? "y" : "ies"}
          </span>
        </Toolbar>

        {isError ? (
          <Empty
            title="Categories could not be loaded"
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
        ) : (
          <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
            <CategoriesTable
              rows={filtered}
              selected={selectedId}
              onSelect={setSelectedId}
              onCreate={openCreate}
              onEdit={openEdit}
              isLoading={isLoading}
            />
          </div>
        )}
      </Card>

      <CategoryModal
        open={modal.open}
        onOpenChange={(open) => setModal((current) => ({ ...current, open }))}
        categories={data ?? []}
        editing={editing}
      />
    </div>
  );
}
