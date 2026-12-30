"use client";

import type { ReactNode } from "react";
import { useWorkspace } from "../../outbox/useWorkspace";
import { OfflinePage } from "../OfflinePage";

type WorkspaceProps = { header: ReactNode; children: ReactNode };

export function Workspace({ header, children }: WorkspaceProps) {
  const { place, onClickCapture } = useWorkspace();

  return (
    <div
      onClickCapture={onClickCapture}
      className="group flex min-h-dvh flex-col lg:grid lg:grid-cols-[13.75rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-16 lg:px-12 lg:pt-8 lg:pb-12"
    >
      {header}
      <main className="min-w-0 px-6 pt-8 pb-30 max-lg:group-has-data-inner:flex max-lg:group-has-data-inner:grow max-lg:group-has-data-inner:flex-col max-lg:group-has-data-inner:pt-5 max-lg:group-has-data-inner:pb-0 lg:px-0 lg:pt-2 lg:pb-0">
        {place === null ? children : <OfflinePage key={place} place={place} />}
      </main>
    </div>
  );
}
