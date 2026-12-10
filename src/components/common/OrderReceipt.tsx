"use client";

import { bdt } from "@/lib/utils";
import Image from "next/image";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import type {
  OrderDisplay,
  OrderLine,
  OrderReceipt as Receipt,
} from "@/redux/apis/types/order.types";
import { Star } from "lucide-react";

export default function OrderReceipt({
  order,
  printable = false,
  canReview = false,
  onReview,
}: {
  order: OrderDisplay | Receipt;
  printable?: boolean;
  canReview?: boolean;
  onReview?: (line: OrderLine) => void;
}) {
  return (
    <div id={printable ? "order-invoice" : undefined} className="space-y-6">
      {printable && (
        <style>{`@media print { body * { visibility: hidden !important; } #order-invoice, #order-invoice * { visibility: visible !important; } #order-invoice { position: absolute; left: 0; top: 0; width: 100%; padding: 24px; background: white; color: black; } }`}</style>
      )}
      {"number" in order && (
        <div className="flex flex-wrap justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-semibold">Receipt {order.number}</h2>
            <p className="text-sm text-muted-foreground">
              {new Date(order.createdAt).toLocaleString("en-GB")}
            </p>
          </div>
          <div className="text-sm">
            <StatusBadge status={order.status} />
            <p>COD · {order.paidAt ? "Collected" : "Unpaid"}</p>
          </div>
        </div>
      )}
      <ul className="divide-y divide-border" aria-label="Order items">
        {order.lines.map((line) => {
          const reviewed = line.isReviewed;
          const returned = line.components.some(
            (c) => (c.returnedSellable ?? 0) + (c.returnedDamaged ?? 0) > 0,
          );
          return (
            <li key={line.id} className="py-4 first:pt-0">
              <div className="flex justify-between gap-3">
                <Image
                  src={
                    line.imageUrl ??
                    line.components.find((item) => item.imageUrl)?.imageUrl ??
                    "/product-placeholder.svg"
                  }
                  alt={line.name}
                  width={48}
                  height={60}
                  className="h-15 w-12 shrink-0 rounded bg-muted object-cover"
                  onError={(event) => {
                    event.currentTarget.src = "/product-placeholder.svg";
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {line.name}
                    {line.type === "COMBO" ? " · Combo" : ""}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {line.quantity} × {bdt(line.unitPrice)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <strong>{bdt(line.quantity * line.unitPrice)}</strong>
                  {canReview &&
                    !returned &&
                    (reviewed ? (
                      <span className="text-xs text-muted-foreground">
                        You have reviewed this item
                      </span>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onReview?.(line)}
                      > <Star className="h-3 w-3" />
                        Write review
                      </Button>
                    ))}
                </div>
              </div>
              <ul
                className="mt-2 space-y-1 text-sm text-muted-foreground"
                aria-label="Included physical pieces"
              >
                {line.components.map((component) => (
                  <li key={component.id} className="flex items-center gap-2">
                    {line.type === "COMBO" && (
                      <Image
                        src={component.imageUrl ?? "/product-placeholder.svg"}
                        alt={component.productName}
                        width={32}
                        height={40}
                        className="h-10 w-8 shrink-0 rounded bg-muted object-cover"
                        onError={(event) => {
                          event.currentTarget.src = "/product-placeholder.svg";
                        }}
                      />
                    )}
                    <span>
                      {component.productName} · {component.color} /{" "}
                      {component.size} × {component.quantity}
                      {!!(
                        (component.returnedSellable ?? 0) +
                        (component.returnedDamaged ?? 0)
                      ) && (
                        <span>
                          {" "}
                          · Received: {
                            component.returnedSellable
                          } sellable, {component.returnedDamaged} damaged
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
      <dl className="space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{bdt(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Discount{order.coupon ? ` (${order.coupon.code})` : ""}</dt>
          <dd>-{bdt(order.discount)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Delivery</dt>
          <dd>{bdt(order.deliveryFee)}</dd>
        </div>
        <div className="flex justify-between text-base font-bold">
          <dt>
            {"paidAt" in order && order.paidAt
              ? "Total collected"
              : "status" in order &&
                  ["CANCELLED", "DELIVERY_FAILED", "RETURNED"].includes(
                    order.status,
                  )
                ? "Order total"
                : "Total due on delivery"}
          </dt>
          <dd>{bdt(order.total)}</dd>
        </div>
      </dl>
      <div className="border-t border-border pt-4 text-sm">
        <h3 className="font-semibold">Deliver to</h3>
        <p>
          {order.recipientName} · {order.recipientPhone}
        </p>
        <p>
          {order.addressLine}, {order.area}, {order.district}
          {order.postalCode ? `, ${order.postalCode}` : ""}
        </p>
        {"note" in order && order.note && (
          <p className="mt-2">Note: {order.note}</p>
        )}
      </div>
    </div>
  );
}
