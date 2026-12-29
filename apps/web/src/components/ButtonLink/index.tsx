import Link from "next/link";
import type { ComponentProps } from "react";

type ButtonLinkProps = ComponentProps<typeof Link> & { variant?: "primary" | "secondary" };

const base =
  "inline-flex min-h-15 w-full items-center justify-center rounded-sm px-4 py-2 text-center text-lg/[26px] wrap-anywhere";

const variants = {
  primary:
    "bg-action font-semibold text-on-action hover:bg-action-hover active:translate-y-px active:bg-action-active forced-colors:border",
  secondary:
    "border border-line-strong bg-surface font-medium text-content hover:bg-surface-muted hover:text-action-hover active:bg-line",
};

export function ButtonLink({ variant = "primary", className = "", ...props }: ButtonLinkProps) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
