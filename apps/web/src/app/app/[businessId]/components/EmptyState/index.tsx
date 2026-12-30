import type { ReactNode } from "react";

type EmptyStateProps = { title: string; text: string; children?: ReactNode };

export function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <div className="mt-8 rounded-sm bg-surface-muted p-6 lg:mt-10">
      <h2 className="font-display text-lg/[26px] font-semibold tracking-[-0.012em] [font-stretch:106%]">{title}</h2>
      <p className="mt-1 mb-6 text-base/6 text-content-muted">{text}</p>
      {children}
    </div>
  );
}
