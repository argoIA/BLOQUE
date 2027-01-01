import { Tiles } from "@/components/Tiles";
import { State } from "../State";

export function TilesPreview() {
  return (
    <State name="default, tone, isFramed">
      <Tiles
        tiles={[
          { name: "Total", value: "$200,00", details: ["3 productos"] },
          { name: "Queda", value: "Pagado", icon: "dollar", tone: "success" },
          {
            name: "Cobro",
            value: "Venció hace 5 días",
            details: ["27 de diciembre"],
            icon: "alert-warning",
            tone: "warning",
            isFramed: true,
          },
        ]}
      />
    </State>
  );
}
