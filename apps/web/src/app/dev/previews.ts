import { AvatarColorPickerPreview } from "./components/AvatarColorPickerPreview";
import { AvatarPreview } from "./components/AvatarPreview";
import { ButtonPreview } from "./components/ButtonPreview";
import { IconPreview } from "./components/IconPreview";
import { InlineMessagePreview } from "./components/InlineMessagePreview";
import { NavigationPreview } from "./components/NavigationPreview";
import { OtpInputPreview } from "./components/OtpInputPreview";
import { SeparatorPreview } from "./components/SeparatorPreview";
import { SkeletonPreview } from "./components/SkeletonPreview";
import { TextFieldPreview } from "./components/TextFieldPreview";

export const previews = {
  Avatar: AvatarPreview,
  AvatarColorPicker: AvatarColorPickerPreview,
  Button: ButtonPreview,
  Icon: IconPreview,
  InlineMessage: InlineMessagePreview,
  Navigation: NavigationPreview,
  OtpInput: OtpInputPreview,
  Separator: SeparatorPreview,
  Skeleton: SkeletonPreview,
  TextField: TextFieldPreview,
};

export type PreviewName = keyof typeof previews;
