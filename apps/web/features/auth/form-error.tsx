/** Form-level error (e.g. wrong credentials), announced to screen readers. */
export function FormError({ message }: { message?: string }) {
  return (
    <div role="alert">
      {message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 type-body-sm text-destructive">
          {message}
        </p>
      ) : null}
    </div>
  );
}
