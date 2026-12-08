"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import StarRating from "@/components/common/StarRating";
import { activeFlash, priceOf, totalStock, type Product } from "@/data/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/providers/StoreProvider";
import useWishlist from "@/hooks/useWishlist";
import { bdt, cn } from "@/lib/utils";
import { useCms } from "@/lib/useCms";
import { productHref } from "@/lib/productHref";
import { discountPct, reviewCount, visibleReviews } from "@/lib/storefront";
import { comboDiscountLabel } from "@/lib/combo-pricing";

export default function ProductCard({
  p,
  index = 0,
  now,
}: {
  p: Product;
  index?: number;
  now?: number;
}) {
  useCms();
  const { reviews } = useStore();
  const wishlist = useWishlist();
  const wishlistType = p.type === "COMBO" ? "COMBO" : "PRODUCT";
  const wishlistId =
    wishlistType === "COMBO" ? (p.comboId ?? p.id) : p.id;
  const liked = wishlist.has(wishlistType, wishlistId);
  const flash = activeFlash(p, now ?? undefined);
  const price = priceOf(p, now ?? undefined);
  const was =
    p.type === "COMBO"
      ? (p.savings ?? 0) > 0
        ? (p.combinedPrice ?? 0)
        : 0
      : flash
        ? (p.offer ?? p.price)
        : p.offer
          ? p.price
          : 0;
  const badges = [
    ...(flash ? [`FLASH −${flash.discountPct}%`] : []),
    ...p.badges,
    ...((p.lowStock ??
    (p.type !== "COMBO" && totalStock(p) > 0 && totalStock(p) < 25))
      ? ["LOW STOCK"]
      : []),
    ...(p.inStock === false ? ["OUT OF STOCK"] : []),
  ].slice(0, 2);
  const off = discountPct(p, price);
  const count = reviewCount(p, reviews);
  const writtenReviews = visibleReviews(reviews).filter(
    (review) => review.productId === p.id,
  );
  const rating =
    p.rating > 0
      ? p.rating
      : writtenReviews.length
        ? writtenReviews.reduce((sum, review) => sum + review.rating, 0) /
          writtenReviews.length
        : 0;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5% 0px" }}
      transition={{
        duration: 0.6,
        delay: (index % 4) * 0.07,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative"
    >
      <Link href={productHref(p)} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[3px] bg-muted">
          <Image
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            src={p.images[0] || "/product-placeholder.svg"}
            alt={p.name}
            loading={index === 0 ? "eager" : "lazy"}
            className="absolute inset-0 h-full w-full object-cover transition-all duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-110 group-hover:opacity-0"
          />
          <Image
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw"
            src={p.images[1] ?? p.images[0] ?? "/product-placeholder.svg"}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-[900ms] ease-[cubic-bezier(.2,.7,.2,1)] group-hover:scale-100 group-hover:opacity-100"
          />
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {badges.map((b) => (
              <Badge
                key={b}
                className={
                  b.startsWith("FLASH")
                    ? "bg-accent text-accent-foreground"
                    : undefined
                }
              >
                {b.replace("_", " ")}
              </Badge>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 translate-y-full bg-foreground/90 py-3 text-center backdrop-blur transition-transform duration-500 group-hover:translate-y-0">
            <span className="label-mono text-background">
              View
              {p.type === "COMBO"
                ? ` - ${p.items?.reduce((sum, item) => sum + item.quantity, 0)} pieces`
                : p.sizes.length
                  ? ` - ${p.sizes[0]} to ${p.sizes[p.sizes.length - 1]}`
                  : ""}
            </span>
          </div>
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <p className="label-mono text-muted-foreground">
              {p.type === "COMBO"
                ? "Fixed combo"
                : [p.sub, p.sku].filter(Boolean).join(" / ")}
            </p>
            <h3 className="font-display mt-1.5  leading-none transition-colors group-hover:text-accent">
              {p.name}
            </h3>
            {p.type !== "COMBO" && (
              <p
                className="mt-2 flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
                aria-label={
                  count > 0
                    ? `${rating.toFixed(1)} out of 5, ${count} review${count === 1 ? "" : "s"}`
                    : "0 reviews"
                }
              >
                <StarRating
                  value={count > 0 ? rating : 0}
                  size={13}
                  className="shrink-0"
                />
                {count > 0 && (
                  <span className="font-semibold text-foreground">
                    {rating.toFixed(1)}
                  </span>
                )}
                <span>
                  {count > 0
                    ? `(${count} review${count === 1 ? "" : "s"})`
                    : "0 reviews"}
                </span>
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="font-semibold">{bdt(price)}</p>
            {was > 0 && (
              <p className="text-xs text-muted-foreground line-through">
                {bdt(was)}
              </p>
            )}
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          {p.colors.map((c) => (
            <span
              key={c.name}
              title={c.name}
              className="h-3.5 w-3.5 rounded-full border border-foreground/40"
              style={{ background: c.hex }}
            />
          ))}
          {p.type === "COMBO"
            ? (p.savings ?? 0) > 0 && (
                <span className="label-mono ml-auto text-accent">
                  {comboDiscountLabel(p.discountPercentage ?? 0)}
                </span>
              )
            : off > 0 && (
                <span className="label-mono ml-auto text-accent">−{off}%</span>
              )}
        </div>
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        shape="pill"
        aria-pressed={liked}
        aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
        disabled={wishlist.pending}
        onClick={() => void wishlist.toggle({ type: wishlistType, itemId: wishlistId })}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-card/90 text-foreground"
      >
        <motion.span
          key={String(liked)}
          initial={{ scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 12 }}
        >
          <Heart size={16} className={cn(liked && "fill-accent text-accent")} />
        </motion.span>
      </Button>
    </motion.article>
  );
}
