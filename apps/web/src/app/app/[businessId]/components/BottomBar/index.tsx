import type { ReactNode } from "react";

export function BottomBar({ children }: { children: ReactNode }) {
  return (
    <div
      data-bottom-bar
      className="-mx-6 mt-auto flex flex-col gap-4 border-t border-line bg-surface px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:hidden [@media(height>=30rem)]:sticky [@media(height>=30rem)]:bottom-0"
    >
      {children}
    </div>
  );
}
