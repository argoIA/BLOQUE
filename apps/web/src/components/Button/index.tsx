import type { ButtonHTMLAttributes } from "react";
import { BlockLoader } from "@/components/BlockLoader";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
  loading?: boolean;
  icon?: IconName;
};

const base = "inline-flex items-center rounded-sm enabled:cursor-pointer";

const variants = {
  primary: {
    idle: "h-15 w-full justify-center gap-2.5 text-lg/[26px] font-semibold",
    enabled:
      "bg-action text-on-action enabled:hover:bg-action-hover enabled:active:translate-y-px enabled:active:bg-action-active",
    disabled: "bg-action-disabled text-on-action-disabled",
  },
  ghost: {
    idle: "-ml-2 min-h-11 self-start gap-1.5 px-2 text-base/[22px] font-medium",
    enabled:
      "text-content underline underline-offset-3 enabled:hover:bg-surface-muted enabled:hover:text-action-hover enabled:active:bg-line",
    disabled: "text-content-disabled",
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
  ...props
}: ButtonProps) {
  const style = variants[variant];
  const look = disabled && !loading ? style.disabled : style.enabled;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`${base} ${style.idle} ${look} ${className}`}
      {...props}
    >
      {loading ? <BlockLoader /> : icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
    </button>
  );
}
