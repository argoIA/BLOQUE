import { Select } from "@/components/Select";
import { State } from "../State";

export function SelectPreview() {
  return (
    <State name="default">
      <Select label="Rol" options={{ seller: "Vendedor", owner: "Dueño" }} className="w-37.5" />
    </State>
  );
}
