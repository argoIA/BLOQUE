import { AvatarPreview } from "./components/AvatarPreview";
import { AvatarColorPickerPreview } from "./components/AvatarColorPickerPreview";
import { ButtonPreview } from "./components/ButtonPreview";
import { ButtonLinkPreview } from "./components/ButtonLinkPreview";
import { CellFieldPreview } from "./components/CellFieldPreview";
import { ColumnsPreview } from "./components/ColumnsPreview";
import { DateFieldPreview } from "./components/DateFieldPreview";
import { DecimalFieldPreview } from "./components/DecimalFieldPreview";
import { DialogPreview } from "./components/DialogPreview";
import { EmailTextPreview } from "./components/EmailTextPreview";
import { FilterSwitchPreview } from "./components/FilterSwitchPreview";
import { IconPreview } from "./components/IconPreview";
import { IconButtonPreview } from "./components/IconButtonPreview";
import { InfoTipPreview } from "./components/InfoTipPreview";
import { InlineMessagePreview } from "./components/InlineMessagePreview";
import { LoadingPreview } from "./components/LoadingPreview";
import { NavigationPreview } from "./components/NavigationPreview";
import { OptionGroupPreview } from "./components/OptionGroupPreview";
import { OtpInputPreview } from "./components/OtpInputPreview";
import { PriceChangePreview } from "./components/PriceChangePreview";
import { QuantityFieldPreview } from "./components/QuantityFieldPreview";
import { SelectPreview } from "./components/SelectPreview";
import { SelectFieldPreview } from "./components/SelectFieldPreview";
import { SeparatorPreview } from "./components/SeparatorPreview";
import { StatusTextPreview } from "./components/StatusTextPreview";
import { SummaryPreview } from "./components/SummaryPreview";
import { TablePreview } from "./components/TablePreview";
import { TextFieldPreview } from "./components/TextFieldPreview";
import { TilesPreview } from "./components/TilesPreview";
import { ViewSwitchPreview } from "./components/ViewSwitchPreview";

export const previews = {
  Avatar: AvatarPreview,
  AvatarColorPicker: AvatarColorPickerPreview,
  Button: ButtonPreview,
  ButtonLink: ButtonLinkPreview,
  CellField: CellFieldPreview,
  Columns: ColumnsPreview,
  DateField: DateFieldPreview,
  DecimalField: DecimalFieldPreview,
  Dialog: DialogPreview,
  EmailText: EmailTextPreview,
  FilterSwitch: FilterSwitchPreview,
  Icon: IconPreview,
  IconButton: IconButtonPreview,
  InfoTip: InfoTipPreview,
  InlineMessage: InlineMessagePreview,
  Loading: LoadingPreview,
  Navigation: NavigationPreview,
  OptionGroup: OptionGroupPreview,
  OtpInput: OtpInputPreview,
  PriceChange: PriceChangePreview,
  QuantityField: QuantityFieldPreview,
  Select: SelectPreview,
  SelectField: SelectFieldPreview,
  Separator: SeparatorPreview,
  StatusText: StatusTextPreview,
  Summary: SummaryPreview,
  Table: TablePreview,
  TextField: TextFieldPreview,
  Tiles: TilesPreview,
  ViewSwitch: ViewSwitchPreview,
};

export type PreviewName = keyof typeof previews;
