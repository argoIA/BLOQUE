import type { ReactNode } from "react";

export function State({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <span className="text-sm text-content-muted">{name}</span>
      {children}
    </div>
  );
}
