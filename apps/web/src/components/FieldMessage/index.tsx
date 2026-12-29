import { Icon } from "@/components/Icon";

type FieldMessageProps = { id: string; message?: string; error?: boolean; hidden?: boolean };

export function FieldMessage({ id, message, error = false, hidden = false }: FieldMessageProps) {
  const look = hidden
    ? "sr-only"
    : `mt-2 flex gap-2 text-sm/5 empty:hidden ${error ? "text-error" : "text-content-muted"}`;

  return (
    <p id={id} aria-live="polite" className={look}>
      {message && (
        <>
          <Icon name={error ? "alert-error" : "alert-info"} size={18} className="mt-px shrink-0" />
          <span className="min-w-0 wrap-anywhere">{message}</span>
        </>
      )}
    </p>
  );
}
