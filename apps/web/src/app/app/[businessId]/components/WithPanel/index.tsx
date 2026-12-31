import type { ReactNode } from "react";

type WithPanelProps = { panel: ReactNode; isWide?: boolean; children: ReactNode };

export function WithPanel({ panel, isWide = false, children }: WithPanelProps) {
  return (
    <div className="flex grow flex-col gap-10 pb-10 lg:flex-row-reverse lg:flex-wrap lg:items-start lg:justify-end lg:gap-x-12 lg:pb-0">
      <div className="min-w-0 lg:max-w-100 lg:flex-[1_1_17.5rem] lg:rounded-sm lg:bg-surface-subtle lg:px-6 lg:py-8">
        {panel}
      </div>
      <div className={`flex min-w-0 flex-col gap-10 lg:max-w-150 ${isWide ? "lg:flex-[1_1_35rem]" : "lg:flex-[1_1_20rem]"}`}>{children}</div>
    </div>
  );
}
