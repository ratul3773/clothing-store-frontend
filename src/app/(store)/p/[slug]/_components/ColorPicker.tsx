"use client";

import Tooltip from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Product } from "@/data/catalog";

interface Props {
  colors: Product["colors"];
  index: number;
  onSelect: (i: number) => void;
}

export default function ColorPicker({ colors, index, onSelect }: Props) {
  return (
    <div className="mt-8">
      <p className="label-mono mb-3">
        Colour —{" "}
        <span className="text-muted-foreground">{colors[index].name}</span>
      </p>
      <div className="flex gap-3">
        {colors.map((c, i) => (
          <Tooltip key={c.name} label={c.name}>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              shape="pill"
              aria-label={c.name}
              aria-pressed={index === i}
              onClick={() => onSelect(i)}
              className={cn(
                "relative h-8 w-8 border border-foreground/40 p-0 transition hover:scale-110",
                index === i &&
                  "ring-2 ring-accent ring-offset-2 ring-offset-background",
              )}
              style={{ background: c.hex }}
            />
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
