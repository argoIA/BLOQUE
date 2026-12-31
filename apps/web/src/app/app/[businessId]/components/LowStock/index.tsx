import { Icon } from "@/components/Icon";

export function LowStock({ children }: { children: string }) {
  return (
    <span className="mt-3 flex gap-1.5 text-[15px]/5 font-medium text-warning">
      <Icon name="alert-warning" size={18} className="mt-px shrink-0" />
      <span>{children}</span>
    </span>
  );
}
