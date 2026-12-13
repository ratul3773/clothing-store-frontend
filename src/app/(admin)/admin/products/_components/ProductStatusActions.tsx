"use client";

import { Button } from "@/components/ui/button";
import useProductStatusActions from "../_hooks/useProductStatusActions";

import { Archive, RotateCcw, Send, Trash2, Undo2 } from "lucide-react";

import AlertDialogText from "@/components/ui/confirm-dialog";
import type { AdminProduct } from "@/redux/apis/types/product.types";
import { FadeArc } from "@/components/animation/fade-arc";

type Props = {
  product: AdminProduct;
  onDeleted?: () => void;
  size?: "sm" | "md";
};

export default function ProductStatusActions({
  product,
  onDeleted,
  size = "md",
}: Props) {
  const {
    confirmDelete,
    setConfirmDelete,
    publish,
    unpublish,
    archive,
    restore,
    remove,
    removeState,
    busy,
    run,
    isPublishing,
    isUnpublishing,
    isArchiving,
    isRestoring,
  } = useProductStatusActions();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {product.status === "DRAFT" && (
        <Button
          isAdmin
          size={size}
          variant="default"
          disabled={busy}
          onClick={() =>
            void run(() => publish(product.id).unwrap(), "Product published.")
          }
        >
          {isPublishing ? (
            <>
              <FadeArc className="size-3.5" /> Publishing…
            </>
          ) : (
            <>
              <Send className="size-3.5" /> Publish
            </>
          )}
        </Button>
      )}

      {product.status === "ACTIVE" && (
        <Button
          isAdmin
          variant="outline"
          size={size}
          disabled={busy}
          onClick={() =>
            void run(
              () => unpublish(product.id).unwrap(),
              "Product moved back to draft.",
            )
          }
        >
          {isUnpublishing ? (
            <>
              <FadeArc className="size-3.5" /> Unpublishing…
            </>
          ) : (
            <>
              <Undo2 className="size-3.5" /> Unpublish
            </>
          )}
        </Button>
      )}

      {product.status === "ARCHIVED" ? (
        <Button
          isAdmin
          variant="outline"
          size={size}
          disabled={busy}
          onClick={() =>
            void run(
              () => restore(product.id).unwrap(),
              "Product restored as a draft.",
            )
          }
        >
          {isRestoring ? (
            <>
              <FadeArc className="size-3.5" /> Restoring…
            </>
          ) : (
            <>
              <RotateCcw className="size-3.5" /> Restore
            </>
          )}
        </Button>
      ) : (
        <Button
          isAdmin
          variant="outline"
          size={size}
          disabled={busy}
          onClick={() =>
            void run(() => archive(product.id).unwrap(), "Product archived.")
          }
        >
          {isArchiving ? (
            <>
              <FadeArc className="size-3.5" /> Archiving…
            </>
          ) : (
            <>
              <Archive className="size-3.5" /> Archive
            </>
          )}
        </Button>
      )}

      {product.status === "DRAFT" && (
        <>
          <Button
            isAdmin
            size={size}
            variant="destructive"
            disabled={busy}
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 className="size-3.5" /> Delete
          </Button>
          <AlertDialogText
            isAdmin
            open={confirmDelete}
            onOpenChange={setConfirmDelete}
            actionType="delete"
            title="Delete this product?"
            description={`"${product.name}" will be permanently deleted. Only drafts without stock history or reservations can be deleted; otherwise archive it instead.`}
            confirmButtonText="Delete product"
            disabled={removeState.isLoading}
            onConfirm={async () => {
              const ok = await run(
                () => remove(product.id).unwrap(),
                "Product deleted.",
              );
              if (ok) {
                setConfirmDelete(false);
                onDeleted?.();
              }
            }}
          />
        </>
      )}
    </div>
  );
}
