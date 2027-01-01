"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { bonesIf, useIsLoading } from "@/components/Loading/useBones";
import { LeaveGuard } from "../LeaveGuard";

type InnerViewProps = {
  title: string;
  subtitle?: ReactNode;
  back: string | (() => void);
  notices?: ReactNode;
  action?: ReactNode;
  isDirty?: boolean;
  leaveTo?: string;
  children: ReactNode;
};

const backLook =
  "-ml-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-sm px-2 text-base/[22px] font-medium hover:bg-surface-muted active:bg-line lg:-mt-2";

export function InnerView({ title, subtitle, back, notices, action, isDirty = false, leaveTo, children }: InnerViewProps) {
  const isLoading = useIsLoading();
  const exit = leaveTo ?? (typeof back === "string" ? back : null);
  const backContent = (
    <>
      <Icon name="arrow-left" size={18} />
      Volver
    </>
  );

  return (
    <div data-inner className="flex grow flex-col">
      <div>
        {typeof back === "string" ? (
          <Link href={back} className={backLook}>
            {backContent}
          </Link>
        ) : (
          <button type="button" onClick={back} className={backLook}>
            {backContent}
          </button>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-4 lg:mt-1">
        <h1
          {...bonesIf(isLoading && !title.trim())}
          tabIndex={-1}
          className="min-w-0 font-display text-[1.625rem]/8 font-semibold tracking-[-0.012em] wrap-anywhere outline-none! [font-stretch:106%] lg:text-4xl/[2.625rem]"
        >
          {title}
        </h1>
        {action && (
          <div inert={isLoading} className="shrink-0 max-lg:hidden">
            {action}
          </div>
        )}
      </div>
      {subtitle && (
        <p {...bonesIf(isLoading && typeof subtitle !== "string")} className="mt-1 text-base/6 wrap-anywhere text-content-muted">
          {subtitle}
        </p>
      )}
      {notices}
      {isDirty && exit && <LeaveGuard back={exit} />}
      <div inert={isLoading} className="mt-8 flex grow flex-col lg:mt-10">{children}</div>
    </div>
  );
}
