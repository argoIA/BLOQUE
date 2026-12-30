"use client";

import type { ReactNode } from "react";
import { type Viewer, ViewerContext } from "../../useViewer";

export function ViewerProvider({ children, ...viewer }: Viewer & { children: ReactNode }) {
  return <ViewerContext value={viewer}>{children}</ViewerContext>;
}
