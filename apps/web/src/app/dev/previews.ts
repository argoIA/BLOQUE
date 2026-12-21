import { ButtonPreview } from "./components/ButtonPreview";
import { IconPreview } from "./components/IconPreview";

export const previews = {
  Button: ButtonPreview,
  Icon: IconPreview,
};

export type PreviewName = keyof typeof previews;
