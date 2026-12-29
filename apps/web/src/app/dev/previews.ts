import { AvatarColorPickerPreview } from "./components/AvatarColorPickerPreview";
import { AvatarPreview } from "./components/AvatarPreview";
import { ButtonPreview } from "./components/ButtonPreview";
import { ButtonLinkPreview } from "./components/ButtonLinkPreview";
import { DateFieldPreview } from "./components/DateFieldPreview";
import { DecimalFieldPreview } from "./components/DecimalFieldPreview";
import { DialogPreview } from "./components/DialogPreview";
import { EmailTextPreview } from "./components/EmailTextPreview";
import { IconPreview } from "./components/IconPreview";
import { IconButtonPreview } from "./components/IconButtonPreview";
import { InlineMessagePreview } from "./components/InlineMessagePreview";
import { NavigationPreview } from "./components/NavigationPreview";
import { OptionGroupPreview } from "./components/OptionGroupPreview";
import { OtpInputPreview } from "./components/OtpInputPreview";
import { SelectPreview } from "./components/SelectPreview";
import { SeparatorPreview } from "./components/SeparatorPreview";
import { SkeletonPreview } from "./components/SkeletonPreview";
import { TablePreview } from "./components/TablePreview";
import { TextFieldPreview } from "./components/TextFieldPreview";
import { ViewSwitchPreview } from "./components/ViewSwitchPreview";

export const previews = {
  Avatar: AvatarPreview,
  AvatarColorPicker: AvatarColorPickerPreview,
  Button: ButtonPreview,
  ButtonLink: ButtonLinkPreview,
  DateField: DateFieldPreview,
  DecimalField: DecimalFieldPreview,
  Dialog: DialogPreview,
  EmailText: EmailTextPreview,
  Icon: IconPreview,
  IconButton: IconButtonPreview,
  InlineMessage: InlineMessagePreview,
  Navigation: NavigationPreview,
  OptionGroup: OptionGroupPreview,
  OtpInput: OtpInputPreview,
  Select: SelectPreview,
  Separator: SeparatorPreview,
  Skeleton: SkeletonPreview,
  Table: TablePreview,
  TextField: TextFieldPreview,
  ViewSwitch: ViewSwitchPreview,
};

export type PreviewName = keyof typeof previews;
