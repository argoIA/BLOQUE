"use client";

import type { ButtonHTMLAttributes, MouseEvent } from "react";
import { BlockLoader } from "@/components/BlockLoader";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";
import { iconOnMobile, textFromDesktop } from "./mobileIcon";

type Size = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "danger" | "secondary" | "ghost" | "menu";
  size?: Size;
  loading?: boolean;
  icon?: IconName;
  mobileIcon?: IconName;
};

const base = "inline-flex items-center rounded-sm";

const boxes: Record<Size, string> = {
  sm: "min-h-12 justify-center gap-2 px-2.5 text-[15px]/[22px] whitespace-nowrap lg:px-4 lg:text-base/[22px]",
  md: "min-h-12 justify-center gap-2 px-4 text-base/[22px]",
  lg: "min-h-15 w-full justify-center gap-2.5 px-4 text-lg/[26px]",
};

const variants = {
  primary: {
    size: "lg",
    idle: "font-semibold forced-colors:border",
    enabled:
      "cursor-pointer bg-action text-on-action enabled:hover:bg-action-hover enabled:active:translate-y-px enabled:active:bg-action-active",
    loading: "cursor-progress bg-action text-on-action",
    disabled: "bg-action-disabled text-on-action-disabled",
  },
  danger: {
    size: "lg",
    idle: "font-semibold forced-colors:border",
    enabled:
      "cursor-pointer bg-danger text-on-action enabled:hover:bg-danger-hover enabled:active:translate-y-px enabled:active:bg-danger-active",
    loading: "cursor-progress bg-danger text-on-action",
    disabled: "bg-action-disabled text-on-action-disabled",
  },
  secondary: {
    size: "md",
    idle: "border bg-surface font-medium",
    enabled:
      "cursor-pointer border-line-strong text-content enabled:hover:bg-surface-muted enabled:hover:text-action-hover enabled:active:bg-line",
    loading: "cursor-progress border-line-strong text-content",
    disabled: "border-line text-content-disabled",
  },
  ghost: {
    size: null,
    idle: "-ml-2 min-h-11 self-start gap-1.5 px-2 text-base/[22px] font-medium",
    enabled:
      "cursor-pointer text-content underline underline-offset-3 enabled:hover:bg-surface-muted enabled:hover:text-action-hover enabled:active:bg-line",
    loading: "cursor-progress text-content underline underline-offset-3",
    disabled: "text-content-disabled",
  },
  menu: {
    size: null,
    idle: "min-h-11 w-full gap-2.5 px-2 text-base/[22px] font-medium",
    enabled: "cursor-pointer text-content enabled:hover:bg-surface-muted enabled:active:bg-line",
    loading: "cursor-progress text-content",
    disabled: "text-content-disabled",
  },
} as const;

export function Button({
  variant = "primary",
  size,
  loading = false,
  disabled = false,
  icon,
  mobileIcon,
  type = "button",
  className = "",
  children,
  onClick,
  ...props
}: ButtonProps) {
  const style = variants[variant];
  const box = mobileIcon ? iconOnMobile : style.size ? boxes[size ?? style.size] : "";
  const look = loading ? style.loading : disabled ? style.disabled : style.enabled;

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (loading) return event.preventDefault();
    onClick?.(event);
  }

  return (
    <button
      type={type}
      disabled={disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      onClick={handleClick}
      className={`${base} ${box} ${style.idle} ${look} ${className}`}
      {...props}
    >
      {loading ? <BlockLoader /> : icon && <Icon name={icon} size={18} />}
      {mobileIcon && !loading && <Icon name={mobileIcon} size={22} className="lg:hidden" />}
      <span className={mobileIcon && textFromDesktop}>{children}</span>
    </button>
  );
}
