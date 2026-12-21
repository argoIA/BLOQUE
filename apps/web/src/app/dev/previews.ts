import { ButtonPreview } from "./components/ButtonPreview";
import { IconPreview } from "./components/IconPreview";
import { InlineMessagePreview } from "./components/InlineMessagePreview";
import { OtpInputPreview } from "./components/OtpInputPreview";
import { TextFieldPreview } from "./components/TextFieldPreview";

export const previews = {
  Button: ButtonPreview,
  Icon: IconPreview,
  InlineMessage: InlineMessagePreview,
  OtpInput: OtpInputPreview,
  TextField: TextFieldPreview,
};

export type PreviewName = keyof typeof previews;
