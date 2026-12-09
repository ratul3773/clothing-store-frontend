import Image from "next/image";
import { BadgeCheck, CornerDownRight } from "lucide-react";
import StarRating from "@/components/common/StarRating";
import { storageUrl } from "@/lib/image";
import type { Review } from "@/redux/apis/types/review.types";

type Props = {
  review: Review;
  productLabel?: string;
  children?: React.ReactNode;
};

export default function ReviewCard({ review: r, productLabel, children }: Props) {
  return (
    <article className="rounded-[3px] border border-border bg-card/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StarRating value={r.rating} />
        <span className="label-mono flex items-center gap-1 text-moss">
          <BadgeCheck size={13} />
          Verified purchase
          {r.purchasedSize ? ` · Size: ${r.purchasedSize}` : ""}
        </span>
      </div>
      {productLabel && <p className="label-mono mt-3 text-muted-foreground">{productLabel}</p>}
      {r.title && <p className="mt-3 font-semibold">{r.title}</p>}
      {r.body && <p className="mt-2 leading-snug text-foreground/90">“{r.body}”</p>}
      {!r.title && !r.body && <p className="mt-3 text-sm text-muted-foreground">Rated this item.</p>}
      {r.images.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {r.images.map((img) => (
            <a key={img.id} href={storageUrl(img.key)} target="_blank" rel="noreferrer">
              <Image
                width={64}
                height={80}
                src={storageUrl(img.key)}
                alt="Review photo"
                className="h-20 w-16 rounded-[2px] object-cover transition hover:scale-105"
                unoptimized
              />
            </a>
          ))}
        </div>
      )}
      <p className="label-mono mt-3 text-muted-foreground">
        {r.reviewerName} · {new Date(r.createdAt).toLocaleDateString("en-GB")}
      </p>
      {r.reply && (
        <div className="mt-4 flex gap-2 rounded-[3px] bg-foreground/5 p-3 text-sm">
          <CornerDownRight size={16} className="mt-0.5 shrink-0 text-accent" />
          <div>
            <p className="label-mono text-accent">Reply from Mohallah&Co</p>
            <p>{r.reply.body}</p>
          </div>
        </div>
      )}
      {children}
    </article>
  );
}
