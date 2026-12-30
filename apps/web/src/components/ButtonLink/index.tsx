import Link from "next/link";
import type { ComponentProps } from "react";
import { iconOnMobile, textFromDesktop } from "@/components/Button/mobileIcon";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: "primary" | "secondary";
  size?: "sm" | "md" | "lg";
  icon?: IconName;
  mobileIcon?: IconName;
};

const base = "inline-flex items-center justify-center rounded-sm text-center wrap-anywhere";

const sizes = {
  sm: "min-h-12 px-2.5 py-1 text-[15px]/[22px] lg:px-4 lg:text-base/[22px]",
  md: "min-h-12 gap-2 px-4 py-1 text-base/[22px]",
  lg: "min-h-15 w-full gap-2.5 px-4 py-2 text-lg/[26px]",
};

const variants = {
  primary:
    "bg-action font-semibold text-on-action hover:bg-action-hover active:translate-y-px active:bg-action-active forced-colors:border",
  secondary:
    "border border-line-strong bg-surface font-medium text-content hover:bg-surface-muted hover:text-action-hover active:bg-line",
};

export function ButtonLink({
  variant = "primary",
  size = "lg",
  icon,
  mobileIcon,
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={`${base} ${mobileIcon ? iconOnMobile : sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {icon && <Icon name={icon} size={18} className="shrink-0" />}
      {mobileIcon ? (
        <>
          <Icon name={mobileIcon} size={22} className="lg:hidden" />
          <span className={textFromDesktop}>{children}</span>
        </>
      ) : (
        children
      )}
    </Link>
  );
}
