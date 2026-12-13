"use client";

import { Button } from "@/components/ui/button";
import useOffersManager from "../_hooks/useOffersManager";

import { Pencil, Plus, Power } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import Card from "@/components/cms/card";
import CardHeader from "@/components/cms/card-header";
import Empty from "@/components/cms/empty";
import AlertDialogText from "@/components/ui/confirm-dialog";
import { bdt } from "@/lib/utils";
import type { AdminProduct } from "@/redux/apis/types/product.types";

import { formatDate, offerStateTone } from "../_utils/products.utils";
import OfferDialog from "./OfferDialog";

export default function OffersManager({ product }: { product: AdminProduct }) {
  const {
    updateState,
    deactivateState,
    dialog,
    setDialog,
    target,
    setTarget,
    offers,
    toggleActive,
    confirmDeactivate,
  } = useOffersManager({ product });

  return (
    <Card>
      <CardHeader
        title="Offers"
        description="Offers must be lower than the regular price and cannot overlap other active offers."
        actions={
          <Button
            isAdmin
            variant="outline"
            size="sm"
            onClick={() => setDialog({ open: true })}
          >
            <Plus className="size-3.5" /> Add offer
          </Button>
        }
      />
      {offers.length === 0 ? (
        <Empty
          title="No offers"
          description="The product uses its regular price until an offer is active."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
                <th className="px-3 py-2 font-medium">Offer price</th>
                <th className="px-3 py-2 font-medium">State</th>
                <th className="px-3 py-2 font-medium">Starts</th>
                <th className="px-3 py-2 font-medium">Ends</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => (
                <tr
                  key={offer.id}
                  className="border-b border-border last:border-0"
                >
                  <td className="px-3 py-2 font-medium tabular-nums">
                    {bdt(offer.offerPrice)}
                  </td>
                  <td className="px-3 py-2">
                    <Badge tone={offerStateTone(offer.state)}>
                      {offer.state}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">
                    {formatDate(offer.startsAt)}
                  </td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">
                    {offer.endsAt ? formatDate(offer.endsAt) : "No end date"}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        isAdmin
                        variant="outline"
                        size="sm"
                        disabled={updateState.isLoading}
                        onClick={() => void toggleActive(offer)}
                      >
                        <Power className="size-3.5" />
                        {offer.isActive ? "Pause" : "Activate"}
                      </Button>
                      <Button
                        isAdmin
                        variant="outline"
                        size="sm"
                        onClick={() => setDialog({ open: true, offer })}
                      >
                        <Pencil className="size-3.5" /> Edit
                      </Button>
                      <Button
                        isAdmin
                        size="sm"
                        variant="destructive"
                        onClick={() => setTarget(offer)}
                      >
                        Deactivate
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OfferDialog
        productId={product.id}
        regularPrice={product.regularPrice}
        offer={dialog.offer}
        open={dialog.open}
        onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}
      />

      <AlertDialogText
        isAdmin
        open={!!target}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
        actionType="warning"
        title="Deactivate this offer?"
        description="The offer is kept on the product but stops affecting the storefront price."
        confirmButtonText="Deactivate offer"
        disabled={deactivateState.isLoading}
        onConfirm={() => void confirmDeactivate()}
      />
    </Card>
  );
}
