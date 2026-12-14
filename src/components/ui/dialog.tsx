"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import AlertText from "@/components/common/Alert";

function DialogRoot({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/10 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button variant="ghost" className="absolute top-2 right-2" size="icon-sm">
              <X />
              <span className="sr-only">Close</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-header" className={cn("flex flex-col gap-2", className)} {...props} />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & { showCloseButton?: boolean }) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("cn-font-heading text-base leading-none font-medium", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

type DialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  errorMsg?: string;
  setErrorMsg?: (msg: string) => void;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "dialog" | "drawer";
  footer?: React.ReactNode;
  children?: React.ReactNode;
  trigger?: React.ReactNode;
  isAdmin?: boolean;
  className?: string;
};

const sizes = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-lg",
  lg: "sm:max-w-xl",
  xl: "sm:max-w-3xl",
};

function Dialog({
  open,
  onOpenChange,
  title,
  description,
  errorMsg,
  setErrorMsg,
  size = "md",
  variant = "dialog",
  footer,
  children,
  trigger,
  isAdmin = false,
  className,
}: DialogProps) {
  const drawer = variant === "drawer";

  const body = (
    <>
      <div
        className={cn(
          "flex items-start justify-between gap-4 border-b px-5",
          isAdmin ? "border-border py-3" : "border-border p-5",
        )}
      >
        <div className="flex flex-col gap-1">
          <DialogTitle className={cn(!isAdmin && "font-display text-xl")}>{title}</DialogTitle>
          <DialogDescription className={cn("text-xs text-muted-foreground", !description && "sr-only")}>
            {description ?? title}
          </DialogDescription>
        </div>
        <DialogClose
          aria-label="Close"
          className={cn(
            "shrink-0",
            isAdmin
              ? "rounded p-1 text-muted-foreground hover:bg-muted"
              : "grid h-9 w-9 place-items-center rounded-full border border-border transition hover:rotate-90 hover:bg-foreground hover:text-background",
          )}
        >
          <X className={isAdmin ? "size-4" : "size-4"} />
        </DialogClose>
      </div>
      {errorMsg && (
        <div className="px-5 pt-2">
          <AlertText title="Error" description={errorMsg} setSubmitError={setErrorMsg} />
        </div>
      )}
      <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      {footer && (
        <div className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>
      )}
    </>
  );

  const contentClass = cn(
    "flex flex-col gap-0 outline-none",
    drawer
      ? "fixed right-0 top-0 z-90 h-dvh w-full max-w-md bg-card text-card-foreground shadow-2xl"
      : "fixed left-1/2 top-1/2 z-90 max-h-[88dvh] w-[min(92vw,34rem)] overflow-y-auto rounded-md shadow-2xl",
    isAdmin
      ? cn(
          "cms rounded-none border border-border bg-card text-foreground shadow-xl",
          drawer ? "max-w-xl" : "max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-lg",
          !drawer && sizes[size],
        )
      : cn("bg-card text-card-foreground", drawer ? "max-w-md" : "rounded-md"),
    className,
  );

  return (
    <DialogRoot open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      {isAdmin ? (
        <DialogPortal>
          <DialogOverlay className="bg-foreground/40 backdrop-blur-none data-open:animate-none data-closed:animate-none" />
          <DialogPrimitive.Content className={contentClass}>{body}</DialogPrimitive.Content>
        </DialogPortal>
      ) : (
        <AnimatePresence>
          {open && (
            <DialogPortal forceMount>
              <DialogPrimitive.Overlay asChild forceMount>
                <motion.div
                  className="fixed inset-0 z-90 bg-foreground/60 backdrop-blur-[3px]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                />
              </DialogPrimitive.Overlay>
              <DialogPrimitive.Content asChild forceMount>
                <motion.div
                  className={contentClass}
                  initial={drawer ? { x: "100%" } : { opacity: 0, y: 30, x: "-50%", scale: 0.96 }}
                  animate={
                    drawer ? { x: 0 } : { opacity: 1, y: "-50%", x: "-50%", scale: 1 }
                  }
                  exit={
                    drawer ? { x: "100%" } : { opacity: 0, y: 0, x: "-50%", scale: 0.97 }
                  }
                  transition={{ type: "spring", damping: 32, stiffness: 320 }}
                >
                  {body}
                </motion.div>
              </DialogPrimitive.Content>
            </DialogPortal>
          )}
        </AnimatePresence>
      )}
    </DialogRoot>
  );
}

export {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
};
export default Dialog;
