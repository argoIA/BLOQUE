import type { ReactNode } from "react";
import { endAligned } from "./cell";
import styles from "./table.module.css";

type Column = { name: ReactNode; className: string; align?: "end" };
type TableProps = { label: string; columns: Column[]; children: ReactNode };

export function Table({ label, columns, children }: TableProps) {
  return (
    <div className={`rounded-sm bg-surface-subtle px-2 pb-2 ${styles.surface}`}>
      <table aria-label={label} className={`w-full table-fixed ${styles.table}`}>
        <thead>
          <tr>
            {columns.map(({ name, className, align }, index) => (
              <th
                key={index}
                scope="col"
                className={`px-3 py-3 text-sm/5 font-medium text-content-muted lg:px-4 ${align === "end" ? endAligned : "text-left"} ${className}`}
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        {children}
      </table>
    </div>
  );
}
