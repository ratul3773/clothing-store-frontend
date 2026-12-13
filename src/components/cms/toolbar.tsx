import * as React from "react";

import { cn } from "@/lib/utils";

export default function Toolbar({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 border-b border-border p-3",
        className,
      )}
      {...props}
    />
  );
}
