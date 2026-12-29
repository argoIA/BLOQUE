import Link from "next/link";
import type { ComponentProps } from "react";

const look =
  "inline-flex min-h-15 w-full items-center justify-center rounded-sm bg-action px-4 text-center text-lg/[26px] font-semibold text-on-action hover:bg-action-hover active:translate-y-px active:bg-action-active forced-colors:border";

export function ButtonLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return <Link className={`${look} ${className}`} {...props} />;
}
