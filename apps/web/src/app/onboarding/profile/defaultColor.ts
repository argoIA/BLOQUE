import { profileColorNames, type ProfileColor } from "@/components/Avatar/profileColors";

export function defaultColor(userId: string): ProfileColor {
  const total = Array.from(userId).reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return profileColorNames[total % profileColorNames.length] ?? "violet";
}
