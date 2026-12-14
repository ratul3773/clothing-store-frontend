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
    confirmPublish,
    setConfirmPublish,
    unpublish,
    confirmUnpublish,
    setConfirmUnpublish,
    archive,
    confirmArchive,
    setConfirmArchive,
    restore,
    confirmRestore,
    setConfirmRestore,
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
    <>
    <div className="flex flex-wrap items-center gap-2">
      {product.status === "DRAFT" && (
        <Button
          isAdmin
          size={size}
          variant="default"
          disabled={busy}
          onClick={() =>
            setConfirmPublish(true)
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
            setConfirmUnpublish(true)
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
            setConfirmRestore(true)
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
            setConfirmArchive(true)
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
            confirmButtonText="Delete"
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
    <AlertDialogText
      isAdmin
      open={confirmPublish}
      onOpenChange={setConfirmPublish}
      actionType="confirm"
      title="Publish this product?"
      description={`"${product.name}" will be published and made available to customers.`}
      confirmButtonText="Publish"
      disabled={isPublishing}
      onConfirm={async () => {
        const ok = await run(
          () => publish(product.id).unwrap(),
          "Product published.",
        );
        if (ok) {
          setConfirmPublish(false);
        }
      }}
    />
    <AlertDialogText
      isAdmin
      open={confirmUnpublish}
      onOpenChange={setConfirmUnpublish}
      actionType="warning"
      title="Unpublish this product?"
      description={`"${product.name}" will be moved back to a draft and will not be available to customers.`}
      confirmButtonText="Unpublish"
      disabled={isUnpublishing}
      onConfirm={async () => {
        const ok = await run(
          () => unpublish(product.id).unwrap(),
          "Product moved back to draft.",
        );
        if (ok) {
          setConfirmUnpublish(false);
        }
      }}
    />
    <AlertDialogText
      isAdmin
      open={confirmArchive}
      onOpenChange={setConfirmArchive}
      actionType="warning"
      title="Archive this product?"
      description={`"${product.name}" will be archived and will not be available to customers.`}
      confirmButtonText="Archive product"
      disabled={isArchiving}
      onConfirm={async () => {
        const ok = await run(
          () => archive(product.id).unwrap(),
          "Product archived.",
        );
        if (ok) {
          setConfirmArchive(false);
        }
      }}
    />
    <AlertDialogText
      isAdmin
      open={confirmRestore}
      onOpenChange={setConfirmRestore}
      actionType="confirm"
      title="Restore this product?"
      description={`"${product.name}" will be restored and made available to customers.`}
      confirmButtonText="Restore"
      disabled={isRestoring}
      onConfirm={async () => {
        const ok = await run(
          () => restore(product.id).unwrap(),
          "Product restored.",
        );
        if (ok) {
          setConfirmRestore(false);
        }
      }}
    />
    </>
  );
}
