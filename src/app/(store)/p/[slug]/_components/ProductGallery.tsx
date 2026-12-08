"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { activeFlash, type Product } from "@/data/catalog";
import { useCms } from "@/lib/useCms";
import useWishlist from "@/hooks/useWishlist";

const MotionImage = motion.create(Image);

interface Props {
  p: Product;
  color?: Product["colors"][number];
  onSelect?: (i: number) => void;
}

export default function ProductGallery({
  p,
  color = { name: "", hex: "", image: -1 },
  onSelect,
}: Props) {
  useCms();
  const wishlist = useWishlist();
  const wishlistType = p.type === "COMBO" ? "COMBO" : "PRODUCT";
  const wishlistId = wishlistType === "COMBO" ? (p.comboId ?? p.id) : p.id;
  const liked = wishlist.has(wishlistType, wishlistId);
  const flash = activeFlash(p);
  const [selection, setSelection] = useState({
    colorImage: color.image,
    image: color.image >= 0 ? color.image : 0,
  });
  const selectedImage =
    selection.colorImage === color.image
      ? selection.image
      : color.image >= 0
        ? color.image
        : 0;

  const main =
    p.images[selectedImage] ?? p.images[0] ?? "/product-placeholder.svg";
  return (
    <div
      className={cn(
        "grid gap-4",
        p.images.length > 1 ? "grid-cols-[4.5rem_1fr]" : "grid-cols-1",
      )}
    >
      {p.images.length > 1 && (
        <div className="space-y-3">
          {p.images.map((im, i) => (
            <Button
              key={i}
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Show product image ${i + 1}`}
              aria-pressed={selectedImage === i}
              onClick={() => {
                setSelection({ colorImage: color.image, image: i });
                const colorIndex = p.colors.findIndex(
                  (candidate) => candidate.image === i,
                );
                if (colorIndex >= 0) onSelect?.(colorIndex);
              }}
              className={cn(
                "block aspect-[4/5] h-auto w-full overflow-hidden rounded-[2px] border-2 p-0 transition [&>span]:h-full [&>span]:w-full",
                selectedImage === i
                  ? "border-accent"
                  : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <Image
                width={72}
                height={90}
                src={im}
                alt=""
                className="h-full w-full object-cover"
              />
            </Button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] w-[90%] self-start overflow-hidden rounded-[3px] bg-muted">
        <AnimatePresence mode="popLayout">
          <MotionImage
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            loading="eager"
            key={main}
            src={main}
            alt={color.name ? `${p.name} in ${color.name}` : p.name}
            initial={{ clipPath: "inset(0 0 50% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 50% 0)" }}
            // transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>
        <div className="absolute left-4 top-4 flex gap-2">
          {flash && (
            <Badge className="bg-accent text-accent-foreground">{`FLASH −${flash.discountPct}%`}</Badge>
          )}
          {p.badges.map((b) => (
            <Badge key={b}>{b.replace("_", " ")}</Badge>
          ))}
        </div>
        <Button
          type="button"
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={liked}
          variant="ghost"
          size="icon"
          disabled={wishlist.pending}
          onClick={() =>
            void wishlist.toggle({ type: wishlistType, itemId: wishlistId })
          }
          className="absolute right-4 top-4 z-10 rounded-full bg-background/90 shadow-sm"
        >
          <Heart
            size={20}
            className={cn(liked && "fill-accent text-accent")}
          />
        </Button>
      </div>
    </div>
  );
}
