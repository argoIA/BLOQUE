import { IconButton } from "@/components/IconButton";
import { State } from "../State";

export function IconButtonPreview() {
  return (
    <State name="default">
      <IconButton label="Cerrar" icon="close" />
    </State>
  );
}
