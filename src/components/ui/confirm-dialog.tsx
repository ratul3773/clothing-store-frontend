"use client";

import { Trash2Icon, AlertCircle, CheckCircle } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type ActionType = "delete" | "update" | "confirm" | "warning";

interface ConfirmDialogProps {
  title?: string;
  description: string;
  open: boolean;
  isAdmin?: boolean;
  /** @deprecated use isAdmin */
  mode?: "animated" | "normal";
  onOpenChange: (open: boolean) => void;
  onConfirm: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onCancel?: () => void;
  warningMessage?: React.ReactNode;
  actionType?: ActionType;
  disabled?: boolean;
  size?: "default" | "sm";
  confirmButtonText?: string;
}

const getActionConfig = (type: ActionType) => {
  const config: Record<
    ActionType,
    { icon: React.ReactNode; bgColor: string; textColor: string; variant: "destructive" | "default" }
  > = {
    delete: {
      icon: <Trash2Icon className="w-6 h-6" />,
      bgColor: "bg-destructive/10 dark:bg-destructive/20",
      textColor: "text-destructive dark:text-destructive",
      variant: "destructive",
    },
    update: {
      icon: <CheckCircle className="w-6 h-6" />,
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
      textColor: "text-blue-600 dark:text-blue-400",
      variant: "default",
    },
    confirm: {
      icon: <CheckCircle className="w-6 h-6" />,
      bgColor: "bg-green-100 dark:bg-green-900/20",
      textColor: "text-green-600 dark:text-green-400",
      variant: "default",
    },
    warning: {
      icon: <AlertCircle className="w-6 h-6" />,
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
      textColor: "text-yellow-600 dark:text-yellow-400",
      variant: "default",
    },
  };
  return config[type];
};

export default function ConfirmDialog({
  title = "Confirm Action",
  open,
  onOpenChange,
  onConfirm,
  isAdmin: isAdminProp,
  mode,
  description,
  warningMessage,
  actionType = "delete",
  size = "sm",
  confirmButtonText,
  disabled,
}: ConfirmDialogProps) {
  const config = getActionConfig(actionType);
  const isAdmin = isAdminProp ?? mode === "normal";
  const defaultButtonText = {
    delete: "Delete",
    update: "Update",
    confirm: "Confirm",
    warning: "Proceed",
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        size={size}
        className={isAdmin ? "cms data-open:animate-none! data-closed:animate-none!" : undefined}
      >
        <AlertDialogHeader>
          <AlertDialogMedia className={`${config.bgColor} ${config.textColor}`}>
            {config.icon}
          </AlertDialogMedia>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {warningMessage}
        <AlertDialogFooter>
          <AlertDialogCancel isAdmin={isAdmin} disabled={disabled}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            isAdmin={isAdmin}
            variant={config.variant}
            onClick={onConfirm}
            disabled={disabled}
          >
            {confirmButtonText || defaultButtonText[actionType]}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
