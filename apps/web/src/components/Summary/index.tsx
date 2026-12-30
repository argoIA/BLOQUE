"use client";

import type { ReactNode } from "react";
import { useBones } from "@/components/Loading/useBones";

type SummaryProps = { rows: { name: string; value: ReactNode }[] };

export function Summary({ rows }: SummaryProps) {
  return (
    <dl {...useBones()} className="flex flex-col gap-5 text-base/6 tabular-nums">
      {rows.map(({ name, value }) => (
        <div key={name} className="flex justify-between gap-4">
          <dt className="text-content-muted">{name}</dt>
          <dd className="min-w-0 text-right font-semibold wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
