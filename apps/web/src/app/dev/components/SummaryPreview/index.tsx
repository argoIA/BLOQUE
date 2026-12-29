import { Summary } from "@/components/Summary";
import { State } from "../State";

const rows = [
  { name: "Te sale a", value: "$4,20/kg" },
  { name: "Entran al inventario", value: "100 kg" },
  { name: "Pagas en total", value: "$420,00" },
];

export function SummaryPreview() {
  return (
    <State name="default">
      <div className="max-w-sm rounded-sm bg-surface-subtle p-6">
        <Summary rows={rows} />
      </div>
    </State>
  );
}
