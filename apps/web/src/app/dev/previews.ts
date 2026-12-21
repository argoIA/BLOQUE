import { ButtonPreview } from "./components/ButtonPreview";
import { IconPreview } from "./components/IconPreview";
import { TextFieldPreview } from "./components/TextFieldPreview";

export const previews = {
  Button: ButtonPreview,
  Icon: IconPreview,
  TextField: TextFieldPreview,
};

export type PreviewName = keyof typeof previews;
