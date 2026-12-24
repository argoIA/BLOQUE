"use client";

import type { ButtonHTMLAttributes, MouseEvent } from "react";
import { BlockLoader } from "@/components/BlockLoader";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "secondary";
  loading?: boolean;
  icon?: IconName;
};

const base = "inline-flex items-center rounded-sm";

const variants = {
  primary: {
    idle: "h-15 w-full justify-center gap-2.5 text-lg/[26px] font-semibold",
    enabled:
      "cursor-pointer bg-action text-on-action enabled:hover:bg-action-hover enabled:active:translate-y-px enabled:active:bg-action-active",
    loading: "cursor-progress bg-action text-on-action",
    disabled: "bg-action-disabled text-on-action-disabled",
  },
  ghost: {
    idle: "-ml-2 min-h-11 self-start gap-1.5 px-2 text-base/[22px] font-medium",
    enabled:
      "cursor-pointer text-content underline underline-offset-3 enabled:hover:bg-surface-muted enabled:hover:text-action-hover enabled:active:bg-line",
    loading: "cursor-progress text-content underline underline-offset-3",
    disabled: "text-content-disabled",
  },
  secondary: {
    idle: "min-h-12 w-full justify-center gap-2 px-3 text-base/[22px] font-medium",
    enabled: "cursor-pointer bg-surface-subtle text-content enabled:hover:bg-surface-muted enabled:active:bg-line",
    loading: "cursor-progress bg-surface-subtle text-content",
    disabled: "bg-surface-subtle text-content-disabled",
  },
};

export function Button({
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  type = "button",
  className = "",
  children,
  onClick,
  ...props
}: ButtonProps) {
  const style = variants[variant];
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
      className={`${base} ${style.idle} ${look} ${className}`}
      {...props}
    >
      {loading ? <BlockLoader /> : icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
    </button>
  );
}
