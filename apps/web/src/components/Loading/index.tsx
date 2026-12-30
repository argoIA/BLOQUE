"use client";

import type { ReactNode } from "react";
import styles from "./loading.module.css";
import { LoadingContext, useIsLoading } from "./useBones";

export function Loading({ children }: { children: ReactNode }) {
  if (useIsLoading()) return children;

  return (
    <>
      <p role="status" className="sr-only">
        Cargando…
      </p>
      <div className={`contents ${styles.loading}`}>
        <LoadingContext value={true}>{children}</LoadingContext>
      </div>
    </>
  );
}
