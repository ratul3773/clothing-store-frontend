"use client";

import { AnimatePresence } from "motion/react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import AddressCard from "../_components/AddressCard";
import AddressFormSheet from "../_components/AddressFormSheet";
import useAddressBook from "../_hooks/useAddressBook";
import AlertDialogText from "@/components/ui/confirm-dialog";
export default function AddressesTab() {
  const book = useAddressBook();

  if (book.isLoading) {
    return (
      <div role="status" aria-label="Loading saved addresses" className="grid gap-4 sm:grid-cols-3">
        <span className="sr-only">Loading saved addresses…</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex h-52 flex-col justify-between rounded-[3px] border border-border bg-card/60 p-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-4 w-20 rounded-sm" />
              </div>
              <Skeleton className="h-4 w-32 rounded-sm" />
              <Skeleton className="h-3.5 w-28 rounded-sm" />
              <Skeleton className="h-3.5 w-full rounded-sm" />
              <Skeleton className="h-3.5 w-3/4 rounded-sm" />
            </div>
            <div className="flex gap-2 pt-2">
              <Skeleton className="h-8 w-16 rounded-sm" />
              <Skeleton className="h-8 w-16 rounded-sm" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (book.isError) {
    return (
      <div role="alert" className="space-y-3 py-10 text-center">
        <p className="text-muted-foreground">
          Could not load your saved addresses.
        </p>
        <Button size="sm" onClick={() => void book.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex items-center justify-between">
        <p className="label-mono text-muted-foreground">
          {book.list.length} saved
        </p>
        <Button size="sm" variant="accent" onClick={book.startNew}>
          <Plus size={14} /> Add address
        </Button>
      </div>
      {book.list.length === 0 && (
        <p className="py-10 text-muted-foreground">
          No saved addresses. Add one to speed up checkout.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {book.list.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={() => book.startEdit(address)}
              onMakeDefault={() => void book.makeDefault(address)}
              onDelete={() => book.setDeleting(address)}
              isLoading={book.isSaving}
              isDeleting={book.isDeleting}
            />
          ))}
        </AnimatePresence>
      </div>
      <AddressFormSheet
        open={book.open}
        onOpenChange={(open) => !open && book.closeForm()}
        form={book.form}
        editing={!!book.editing}
        isSaving={book.isSaving}
        onSubmit={book.save}
        error={book.error}
        setError={book.setError}
      />

      <AlertDialogText
        open={!!book.deleting}
        onOpenChange={(open) => !open && book.setDeleting(null)}
        title="Delete Address"
        description="Are you sure you want to delete this address?"
        onConfirm={() => void book.remove()}
        onCancel={() => book.setDeleting(null)}
      />
    </>
  );
}
