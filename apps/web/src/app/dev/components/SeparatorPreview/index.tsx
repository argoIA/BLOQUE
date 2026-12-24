import { Separator } from "@/components/Separator";
import { State } from "../State";

export function SeparatorPreview() {
  return (
    <State name="de borde a borde">
      <div className="max-w-70 rounded-sm border border-line">
        <p className="p-4">Arriba</p>
        <Separator />
        <p className="p-4">Abajo</p>
      </div>
    </State>
  );
}
