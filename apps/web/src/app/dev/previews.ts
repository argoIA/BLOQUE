import { ButtonPreview } from "./components/ButtonPreview";
import { IconPreview } from "./components/IconPreview";
import { OtpInputPreview } from "./components/OtpInputPreview";
import { TextFieldPreview } from "./components/TextFieldPreview";

export const previews = {
  Button: ButtonPreview,
  Icon: IconPreview,
  OtpInput: OtpInputPreview,
  TextField: TextFieldPreview,
};

export type PreviewName = keyof typeof previews;
