
"use client";

import type { LucideIcon } from "lucide-react";
import type { InputHTMLAttributes, ReactNode } from "react";
import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import { Controller } from "react-hook-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import Select from "../ui/select";
import { Textarea } from "../ui/textarea";

type FormFieldProps<T extends FieldValues> = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "name" | "type" | "value" | "defaultValue" | "onChange" | "form"
> & {
  form: UseFormReturn<T>;
  id: string;
  name: FieldPath<T>;
  label: ReactNode;
  type?: React.HTMLInputTypeAttribute;
  description?: ReactNode;
  startIcon?: LucideIcon;
  endAction?: ReactNode;
  options?: { value: string; label: string; disabled?: boolean }[];
  isSwitch?: boolean;
  isSelect?: boolean;
  isInput?: boolean;
  isTextArea?: boolean;
  isAdmin?: boolean;
  onValueChange?: (value: string) => void;
  rows?: number;
  valueAsNumber?: boolean;
};
export function FormField<T extends FieldValues>({
  form,
  id,
  name,
  label,
  type = "text",
  description,
  startIcon: StartIcon,
  options,
  endAction,
  className,
  isSwitch,
  isSelect,
  isInput,
  isTextArea,
  isAdmin,
  onValueChange,
  rows = 4,
  valueAsNumber,
  ...inputProps
}: FormFieldProps<T>) {
  return (
    <Controller
      control={form.control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={cn("px-2", className)}>
          {!isSwitch && <FieldLabel htmlFor={id}>{label}</FieldLabel>}

          <div className="relative">
            {StartIcon && (
              <StartIcon className={`pointer-events-none absolute left-3 ${isTextArea ? "top-4/14" : "top-1/2"} size-4 -translate-y-1/2 text-muted-foreground`} />
            )}
            {isSelect && options && (
              <Select
                value={field.value ?? ""}
                onChange={(v) => { field.onChange(v); onValueChange?.(v); }}
                id={id}
                label={typeof label === "string" ? label : undefined}
                disabled={inputProps.disabled || field.disabled}
                onBlur={field.onBlur}
                triggerRef={field.ref}
                options={inputProps.placeholder ? [{ value: "", label: inputProps.placeholder }, ...options] : options}
                isAdmin={isAdmin}
                className="w-full"
                aria-invalid={fieldState.invalid}
              />
            )}
            {isInput &&
              <Input
                {...field}
                {...inputProps}
                id={id}
                type={type}
                value={typeof field.value === "number" && !Number.isFinite(field.value) ? "" : field.value ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  field.onChange(valueAsNumber ? (value === "" ? NaN : Number(value)) : value);
                  onValueChange?.(value);
                }}
                aria-invalid={fieldState.invalid}
                isAdmin={isAdmin}
                className={cn(
                  StartIcon && "pl-10",
                  endAction && "pr-12",
                  className,
                )}
              />}
            {isTextArea && (
              <Textarea
                {...field}
                id={id}
                value={field.value ?? ""}
                aria-invalid={fieldState.invalid}
                placeholder={inputProps.placeholder}
                disabled={inputProps.disabled || field.disabled}
                maxLength={inputProps.maxLength}
                isAdmin={isAdmin}
                rows={rows}
                className={cn(
                  StartIcon && "pl-10",
                  endAction && "pr-12",
                )}
              />
            )}
            {isSwitch && (
              <Switch
                id={id}
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={inputProps.disabled || field.disabled}
                label={typeof label === "string" ? label : undefined}
                aria-invalid={fieldState.invalid}
              />
            )}
            {endAction}
          </div>

          {description && (
            <FieldDescription>{description}</FieldDescription>
          )}

          {fieldState.error && (
            <FieldError errors={[fieldState.error]} />
          )}
        </Field>
      )}
    />
  );
}

/** Storefront input styling for plain (non-RHF) inputs. */
export const inputCls =
  "h-12 w-full rounded-[3px] border border-foreground/40 bg-card px-4 text-sm outline-none transition placeholder:text-foreground/40 hover:border-foreground focus:border-accent focus:ring-2 focus:ring-accent/30";

export { Field, FieldDescription, FieldLabel };
