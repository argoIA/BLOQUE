"use client";

import { type ReactNode, useId } from "react";
import { useBones } from "@/components/Loading/useBones";

type ColumnProps = { title: string; count: number; note?: string; empty: string; children: ReactNode };

export const card =
  "flex flex-col items-start gap-7 rounded-sm bg-surface px-4 py-7 wrap-anywhere forced-colors:border";

export function Columns({ children }: { children: ReactNode }) {
  return (
    <div {...useBones()} className="grid grid-cols-3 items-start gap-4">
      {children}
    </div>
  );
}

export function Column({ title, count, note, empty, children }: ColumnProps) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="min-w-0 rounded-sm bg-surface-subtle p-2 forced-colors:border">
      <div className="px-2 pt-3 pb-4">
        <div className="flex justify-between gap-3 text-[1.0625rem]/6">
          <h2 id={id} className="font-semibold">
            {title}
          </h2>
          <span className="text-content-muted tabular-nums">{count}</span>
        </div>
        {note && <p className="mt-1 text-base/6 text-content-muted tabular-nums">{note}</p>}
      </div>
      {count === 0 ? (
        <p className="rounded-sm bg-surface px-4 py-5 text-base/6 text-content-muted">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">{children}</ul>
      )}
    </section>
  );
}
