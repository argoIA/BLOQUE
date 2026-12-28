import type { ButtonHTMLAttributes } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/components/Icon/paths";

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label"> & {
  label: string;
  icon: IconName;
  iconSize?: number;
};

export function IconButton({ label, icon, iconSize = 20, className = "", ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-sm hover:bg-surface-muted active:bg-line ${className}`}
      {...props}
    >
      <Icon name={icon} size={iconSize} />
    </button>
  );
}
