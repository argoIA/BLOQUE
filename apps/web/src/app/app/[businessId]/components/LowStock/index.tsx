import { Icon } from "@/components/Icon";

export function LowStock({ children }: { children: string }) {
  return (
    <span className="mt-1 flex gap-1 text-sm/5 font-medium text-warning">
      <Icon name="alert-warning" size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </span>
  );
}
