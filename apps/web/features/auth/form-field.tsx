import { Input } from "@repo/ui/components/input";
import { Label } from "@repo/ui/components/label";
import type { ComponentProps } from "react";

type FormFieldProps = Omit<ComponentProps<"input">, "id" | "name"> & {
  name: string;
  label: string;
  error?: string;
};

/** Labelled input with an inline error wired up for screen readers. */
export function FormField({
  name,
  label,
  error,
  ...inputProps
}: FormFieldProps) {
  const id = `field-${name}`;
  const errorId = `${id}-error`;
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...inputProps}
      />
      {error ? (
        <p id={errorId} className="type-body-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
