"use client";

import Image from "next/image";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  images: string[];
  max: number;
  disabled?: boolean;
  onAdd: (files: FileList | null) => void;
  onRemove: (index: number) => void;
};

export default function ReviewImagePicker({
  images,
  max,
  disabled,
  onAdd,
  onRemove,
}: Props) {
  return (
    <div>
      <span className="label-mono mb-1.5 block text-muted-foreground">
        Photos ({images.length}/{max})
      </span>
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className="relative">
            <Image
              width={77}
              height={96}
              src={src}
              alt={`Review photo ${i + 1}`}
              className="h-20 w-20 rounded-[2px] object-cover"
              unoptimized
            />
            <Button
              type="button"
              variant="destructive"
              size="icon-sm"
              shape="pill"
              onClick={() => onRemove(i)}
              aria-label="Remove photo"
              disabled={disabled}
              className="absolute -right-2 -top-2 h-5 w-5 "
            >
              <X size={15} />
            </Button>
          </div>
        ))}
        {images.length < max && (
          <label
            className={`grid h-10 w-10 place-items-center rounded-[2px] border border-dashed border-foreground/50 text-muted-foreground transition ${disabled ? "opacity-50" : "cursor-pointer hover:border-accent hover:text-accent"}`}
          >
            <ImagePlus size={22} />
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="sr-only"
              disabled={disabled}
              onChange={(e) => {
                onAdd(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>
    </div>
  );
}
