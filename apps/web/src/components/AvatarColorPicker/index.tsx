"use client";

import { useId } from "react";
import { Avatar } from "@/components/Avatar";
import { profileColorNames, profileColors, type ProfileColor } from "@/components/Avatar/profileColors";
import { Icon } from "@/components/Icon";

type AvatarColorPickerProps = {
  label: string;
  hint?: string;
  name: string;
  displayName: string;
  initials: string;
  value: ProfileColor;
  onChange: (color: ProfileColor) => void;
};

const swatch =
  "flex size-12 items-center justify-center rounded-sm text-on-profile forced-color-adjust-none group-hover:ring-1 group-hover:ring-action group-hover:ring-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-focus peer-focus-visible:ring-0 peer-focus-visible:ring-offset-0";

export function AvatarColorPicker({
  label,
  hint,
  name,
  displayName,
  initials,
  value,
  onChange,
}: AvatarColorPickerProps) {
  const hintId = useId();

  return (
    <fieldset aria-describedby={hint ? hintId : undefined} className="min-w-0">
      <legend className="text-[15px]/5 font-medium">{label}</legend>
      {hint && (
        <p id={hintId} className="mt-0.5 text-sm/5 text-content-muted">
          {hint}
        </p>
      )}
      <div className="mt-4 flex items-center gap-4">
        <Avatar initials={initials} color={value} size="lg" />
        <p className="min-w-0 text-lg/[26px] font-semibold wrap-anywhere">{displayName}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {profileColorNames.map((color) => (
          <label key={color} className="group relative block cursor-pointer">
            <input
              type="radio"
              name={name}
              value={color}
              checked={color === value}
              onChange={() => onChange(color)}
              aria-label={profileColors[color].label}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span aria-hidden className={`${swatch} ${profileColors[color].background}`}>
              {color === value && <Icon name="check" size={24} />}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
