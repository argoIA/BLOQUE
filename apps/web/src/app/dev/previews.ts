import { AvatarColorPickerPreview } from "./components/AvatarColorPickerPreview";
import { AvatarPreview } from "./components/AvatarPreview";
import { ButtonPreview } from "./components/ButtonPreview";
import { ButtonLinkPreview } from "./components/ButtonLinkPreview";
import { CellFieldPreview } from "./components/CellFieldPreview";
import { DateFieldPreview } from "./components/DateFieldPreview";
import { DecimalFieldPreview } from "./components/DecimalFieldPreview";
import { DialogPreview } from "./components/DialogPreview";
import { EmailTextPreview } from "./components/EmailTextPreview";
import { IconPreview } from "./components/IconPreview";
import { IconButtonPreview } from "./components/IconButtonPreview";
import { InfoTipPreview } from "./components/InfoTipPreview";
import { InlineMessagePreview } from "./components/InlineMessagePreview";
import { LoadingPreview } from "./components/LoadingPreview";
import { NavigationPreview } from "./components/NavigationPreview";
import { OptionGroupPreview } from "./components/OptionGroupPreview";
import { OtpInputPreview } from "./components/OtpInputPreview";
import { PriceChangePreview } from "./components/PriceChangePreview";
import { SelectPreview } from "./components/SelectPreview";
import { SelectFieldPreview } from "./components/SelectFieldPreview";
import { SeparatorPreview } from "./components/SeparatorPreview";
import { SummaryPreview } from "./components/SummaryPreview";
import { TablePreview } from "./components/TablePreview";
import { TextFieldPreview } from "./components/TextFieldPreview";
import { ViewSwitchPreview } from "./components/ViewSwitchPreview";

export const previews = {
  Avatar: AvatarPreview,
  AvatarColorPicker: AvatarColorPickerPreview,
  Button: ButtonPreview,
  ButtonLink: ButtonLinkPreview,
  CellField: CellFieldPreview,
  DateField: DateFieldPreview,
  DecimalField: DecimalFieldPreview,
  Dialog: DialogPreview,
  EmailText: EmailTextPreview,
  Icon: IconPreview,
  IconButton: IconButtonPreview,
  InfoTip: InfoTipPreview,
  InlineMessage: InlineMessagePreview,
  Loading: LoadingPreview,
  Navigation: NavigationPreview,
  OptionGroup: OptionGroupPreview,
  OtpInput: OtpInputPreview,
  PriceChange: PriceChangePreview,
  Select: SelectPreview,
  SelectField: SelectFieldPreview,
  Separator: SeparatorPreview,
  Summary: SummaryPreview,
  Table: TablePreview,
  TextField: TextFieldPreview,
  ViewSwitch: ViewSwitchPreview,
};

export type PreviewName = keyof typeof previews;
