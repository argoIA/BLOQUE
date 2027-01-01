import { Dialog } from "@/components/Dialog";
import { rowTitle } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import type { Sellable } from "../../orderDraft";

type ProductPickProps = { products: Sellable[]; onPick: (id: string) => void; onClose: () => void };

export function ProductPick({ products, onPick, onClose }: ProductPickProps) {
  const { found, ...search } = useSearch(products);

  return (
    <Dialog title="Agregar producto" onClose={onClose}>
      <div className="mt-6">
        <SearchField {...search} label="Buscar producto" none="No hay ningún producto con ese nombre." />
        <ul className="flex flex-col gap-3">
          {found.map(({ id, name, price, available }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onPick(id)}
                className="w-full cursor-pointer rounded-sm border border-line-strong px-4 py-4 text-left wrap-anywhere hover:bg-surface-muted active:bg-line"
              >
                <span className={rowTitle}>{name}</span>
                <span className="mt-1 block text-base/6 text-content-muted">{money(Number(price))} por unidad</span>
                {available !== null && (
                  <span className="mt-1 block text-base/6 text-content-muted">Disponible para vender: {available}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
