import { Icon } from "@/components/Icon";
import { profileColors, type ProfileColor } from "./profileColors";

type AvatarProps = { initials: string; color: ProfileColor; size?: "sm" | "md" | "lg" };

const sizes = {
  sm: { box: "size-8 text-[13px]", icon: 16 },
  md: { box: "size-10 text-base", icon: 20 },
  lg: { box: "size-15 text-2xl", icon: 30 },
};

export function Avatar({ initials, color, size = "md" }: AvatarProps) {
  const { box, icon } = sizes[size];
  const look = initials
    ? `text-on-profile forced-color-adjust-none ${profileColors[color].background}`
    : "bg-surface-muted text-content-muted";

  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-sm leading-none font-semibold ${box} ${look}`}
    >
      {initials || <Icon name="user" size={icon} />}
    </span>
  );
}
