"use client";

import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";
import { useBones } from "@/components/Loading/useBones";

export type Tile = {
  name: string;
  value: string;
  details?: string[];
  tone?: "warning" | "success";
  icon?: IconName;
  isFramed?: boolean;
};

const colors = { warning: "text-warning", success: "text-success" };
const frames = { plain: "lg:flex-1 lg:bg-surface-subtle", framed: "lg:flex-[1.5] lg:bg-surface lg:border" };

export function Tiles({ tiles }: { tiles: Tile[] }) {
  return (
    <dl
      {...useBones()}
      className="flex flex-col gap-5 rounded-sm bg-surface-subtle px-4 py-6 tabular-nums lg:flex-row lg:gap-4 lg:bg-transparent lg:p-0"
    >
      {tiles.map(({ name, value, details = [], tone, icon, isFramed }) => {
        const color = tone ? colors[tone] : "";
        const border = tone === "warning" ? "border-warning" : "border-line-strong";

        return (
          <div
            key={name}
            className={`flex min-w-0 justify-between gap-4 lg:flex-col lg:justify-start lg:gap-2 lg:rounded-sm lg:px-6 lg:py-5 forced-colors:lg:border ${isFramed ? `${frames.framed} ${border}` : frames.plain}`}
          >
            <dt className="text-base/6 text-content-muted">{name}</dt>
            <dd className="min-w-0 wrap-anywhere max-lg:text-right">
              <span
                className={`inline-flex items-center gap-2 text-base/6 font-semibold lg:gap-2.5 lg:font-display lg:text-[1.75rem]/[34px] lg:tracking-[-0.012em] lg:[font-stretch:106%] ${color}`}
              >
                {icon && <Icon name={icon} className="shrink-0 lg:size-6.5" />}
                {value}
              </span>
              {details.map((detail) => (
                <span key={detail} className="mt-1 block text-base/6 text-content-muted lg:mt-2">
                  {detail}
                </span>
              ))}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
