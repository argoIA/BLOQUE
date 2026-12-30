import type { ReactNode } from "react";

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1
      tabIndex={-1}
      className="font-display text-3xl/9 font-semibold tracking-[-0.012em] wrap-anywhere outline-none! [font-stretch:106%] lg:text-4xl/[2.625rem]"
    >
      {children}
    </h1>
  );
}
