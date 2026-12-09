"use client";

import Image from "next/image";
import { BadgeCheck, CornerDownRight } from "lucide-react";
import Reveal from "@/components/common/Reveal";
import StarRating from "@/components/common/StarRating";
import { useGetFeaturedReviewsQuery } from "@/redux/apis/review.api";
import { storageUrl } from "@/lib/image";

function ReviewSlide({
  review: r,
  hidden,
}: {
  review: {
    id: string;
    rating: number;
    title: string | null;
    body: string | null;
    purchasedSize: string | null;
    reviewerName: string;
    imageKeys: string[];
    reply: { body: string } | null;
    product: { name: string } | null;
    combo: { name: string } | null;
  };
  hidden?: boolean;
}) {
  const name = r.product?.name ?? r.combo?.name;
  const quote = r.body || r.title || "Rated this item.";
  const imageKey = r.imageKeys[0];
  return (
    <figure
      aria-hidden={hidden}
      className="flex w-[22rem] shrink-0 flex-col rounded-[3px] border border-border bg-card/70 p-6 transition hover:-translate-y-1.5 hover:shadow-xl"
    >
      <div className="mb-4 flex items-center justify-between">
        <StarRating value={r.rating} />
        <span className="label-mono flex items-center gap-1 text-moss">
          <BadgeCheck size={13} /> Verified
        </span>
      </div>
      <blockquote className="line-clamp-4 text-lg leading-snug">“{quote}”</blockquote>
      {imageKey && (
        <Image
          width={56}
          height={64}
          src={storageUrl(imageKey)}
          alt="Review photo"
          className="mt-4 h-16 w-14 rounded-[2px] object-cover"
          unoptimized
        />
      )}
      {r.reply && (
        <p className="mt-4 flex gap-2 text-xs text-muted-foreground">
          <CornerDownRight size={13} className="mt-0.5 shrink-0 text-accent" />
          <span className="line-clamp-2">{r.reply.body}</span>
        </p>
      )}
      <figcaption className="label-mono mt-auto pt-5 text-muted-foreground">
        {r.reviewerName}
        {name ? ` · ${name}` : ""}
        {r.purchasedSize ? ` · Size: ${r.purchasedSize}` : ""}
      </figcaption>
    </figure>
  );
}

export default function ReviewSlider() {
  const { data } = useGetFeaturedReviewsQuery({ limit: 12 });
  const list = (data ?? []).filter((r) => r.rating >= 4 && (r.body || r.title));
  if (list.length === 0) return null;
  const animate = list.length > 1;
  const track = animate ? [...list, ...list] : list;

  return (
    <section className="mt-28">
      <div className="mx-auto">
        <Reveal>
          <h2 className="font-display text-4xl">
            Verified <span className="text-accent">fit</span> notes
          </h2>
        </Reveal>
      </div>
      <div className={animate ? "marquee-pause mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]" : "mt-10 overflow-hidden px-5 lg:px-10"}>
        <div
          className={animate ? "marquee-rtl flex w-max gap-4 px-2" : "mx-auto flex max-w-[88rem] flex-wrap gap-4"}
          style={animate ? { animationDuration: `${Math.max(16, list.length * 3)}s` } : undefined}
        >
          {track.map((r, i) => (
            <ReviewSlide key={`${r.id}-${i}`} review={r} hidden={animate && i >= list.length} />
          ))}
        </div>
      </div>
    </section>
  );
}
