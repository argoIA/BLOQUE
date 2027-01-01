import { InfoTip } from "@/components/InfoTip";
import { State } from "../State";

export function InfoTipPreview() {
  return (
    <State name="default, hover, focus">
      <p className="flex items-center gap-1 pt-24 text-base/6">
        En el almacén
        <InfoTip label="Qué es lo apartado">
          Lo apartado sigue en el almacén, pero ya no puedes venderlo.
        </InfoTip>
      </p>
    </State>
  );
}
