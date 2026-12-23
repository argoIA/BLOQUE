import { Avatar } from "@/components/Avatar";
import { profileColorNames, profileColors } from "@/components/Avatar/profileColors";
import { State } from "../State";

export function AvatarPreview() {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap items-end gap-10">
        <State name="sm">
          <Avatar initials="ML" color="violet" size="sm" />
        </State>
        <State name="md">
          <Avatar initials="ML" color="violet" />
        </State>
        <State name="lg">
          <Avatar initials="ML" color="violet" size="lg" />
        </State>
        <State name="empty">
          <Avatar initials="" color="violet" size="lg" />
        </State>
      </div>
      <div className="flex flex-wrap gap-10">
        {profileColorNames.map((color) => (
          <State key={color} name={profileColors[color].label}>
            <Avatar initials="ML" color={color} size="lg" />
          </State>
        ))}
      </div>
    </div>
  );
}
