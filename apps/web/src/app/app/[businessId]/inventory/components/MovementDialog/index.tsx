import type { Material, PriceRecord } from "@bloque/api/types";
import { Lines } from "@/components/Lines";
import { PriceChange } from "@/components/PriceChange";
import {
  detailsOf,
  lookOf,
  movedQuantity,
  movementLabel,
  type StockMovement,
  titleOf,
  traceLines,
} from "../../movementText";
import { changeOf } from "../../priceNote";
import { DetailDialog } from "../DetailDialog";

type MovementDialogProps = {
  home: string;
  material: Material;
  movement: StockMovement;
  prices: PriceRecord[];
  today: string;
  onClose: () => void;
};

export function MovementDialog({ home, material, movement, prices, today, onClose }: MovementDialogProps) {
  const { id, measure } = material;
  const isCancelled = movement.status === "cancelled";
  const price = prices.find(({ purchaseId }) => purchaseId === movement.id);
  const change = price && !isCancelled ? changeOf(price) : null;
  const moved = movedQuantity(movement, measure);
  const href =
    movement.kind === "purchase"
      ? `${home}/purchases/${movement.id}?material=${id}`
      : `${home}/${id}/stock-outs/${movement.id}`;

  return (
    <DetailDialog
      title={isCancelled ? lookOf(movement).name : titleOf(movement)}
      rows={[
        ...(isCancelled ? [{ name: movement.kind === "purchase" ? "Proveedor" : "Motivo", value: reasonOrSupplier(movement) }] : []),
        { name: "Cantidad", value: isCancelled ? <s>{moved}</s> : moved },
        ...(change ? [{ name: "Precio", value: <PriceChange tone={change.tone}>{change.text}</PriceChange> }] : []),
        ...detailsOf(movement, today).map(({ name, lines }) => ({ name, value: <Lines text={lines.join("\n")} /> })),
      ]}
      trace={traceLines(movement, id, measure, today)}
      fix={isCancelled ? null : { href, label: movementLabel("Corregir", movement, today) }}
      onClose={onClose}
    />
  );
}

const reasonOrSupplier = (movement: StockMovement) =>
  movement.kind === "purchase" ? (movement.supplierName ?? "Sin proveedor") : titleOf(movement);
