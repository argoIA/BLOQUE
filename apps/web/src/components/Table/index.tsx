"use client";

import type { ReactNode } from "react";
import { useBones } from "@/components/Loading/useBones";
import { endAligned } from "./cell";
import styles from "./table.module.css";

type Column = { name: ReactNode; className: string; align?: "end" | "right" };
type TableProps = { label: string; columns: Column[]; footer?: ReactNode; isStacked?: boolean; children: ReactNode };

const aligned = { start: "text-left", end: endAligned, right: "text-right" };

export function Table({ label, columns, footer, isStacked = false, children }: TableProps) {
  return (
    <div {...useBones()} className={`rounded-sm bg-surface-subtle px-2 pb-2 ${isStacked ? "max-lg:pt-2" : ""} ${styles.surface}`}>
      <table aria-label={label} className={`w-full ${isStacked ? "lg:table-fixed" : "table-fixed"} ${styles.table}`}>
        <thead className={isStacked ? "max-lg:hidden" : ""}>
          <tr>
            {columns.map(({ name, className, align }, index) => (
              <th
                key={index}
                scope="col"
                className={`px-4 py-4 text-sm/5 font-medium text-content-muted ${aligned[align ?? "start"]} ${className}`}
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        {children}
        {footer && <tfoot>{footer}</tfoot>}
      </table>
    </div>
  );
}
