import { CellField } from "@/components/CellField";
import { IconButton } from "@/components/IconButton";
import { useBones } from "@/components/Loading/useBones";
import { PriceChange } from "@/components/PriceChange";
import { listRow } from "@/components/Table/cell";
import { signs } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import { lineFields, type LineListProps } from "../../lineFields";
import { describeLine } from "../../packaging";

export function LineCards({ load, costOf, errors, editsContent = false, onChange, onRemove }: LineListProps) {
  const bones = useBones();

  return (
    <ul
      {...bones}
      aria-label="Insumos de esta compra"
      className="rounded-sm bg-surface-subtle px-2 py-2 tabular-nums min-[87.5rem]:hidden forced-colors:border"
    >
      {load.lines.map((line) => {
        const { unit, total, note } = costOf(line);
        const fields = lineFields(line, load.currency);

        return (
          <li key={line.id} className={`${listRow} text-base/6`}>
            <div className="flex items-start gap-3">
              <p className="min-w-0 flex-1 font-semibold wrap-anywhere">
                {line.name}
                <span className="mt-3 block text-sm/5 font-normal text-content-muted">
                  {describeLine(line, editsContent)}
                </span>
              </p>
              <IconButton
                label={`Quitar ${lowerFirst(line.name)} de la lista`}
                icon="close"
                onClick={() => onRemove(line)}
                className="-my-3 -mr-3 text-content-muted"
              />
            </div>
            <div className="mt-6 grid grid-cols-2 items-end gap-3">
              <CellField
                {...fields.packages}
                value={line.packages}
                invalid={`packages:${line.id}` in errors}
                onChange={(event) => onChange(line, { packages: event.target.value })}
              />
              <CellField
                {...fields.price}
                sign={signs[load.currency]}
                value={line.price}
                invalid={`price:${line.id}` in errors}
                onChange={(event) => onChange(line, { price: event.target.value })}
              />
            </div>
            {editsContent && line.packaging !== "loose" && (
              <div className="mt-6">
                <CellField
                  {...fields.content}
                  value={line.content}
                  invalid={`content:${line.id}` in errors}
                  onChange={(event) => onChange(line, { content: event.target.value })}
                />
              </div>
            )}
            <p className="mt-6 flex justify-between gap-3">
              <span className="text-content-muted">Te sale a {unit}</span>
              <strong className="text-right font-semibold">{total}</strong>
            </p>
            {note && (
              <p className="mt-3">
                <PriceChange tone={note.tone}>{note.text}</PriceChange>
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
