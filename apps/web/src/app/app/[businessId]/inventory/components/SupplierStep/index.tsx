import type { Supplier } from "@bloque/api/types";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/Button";
import { useBones } from "@/components/Loading/useBones";
import { listCard } from "@/components/Table/cell";
import { TextField } from "@/components/TextField";
import { listed, lowerFirst } from "@/lib/text";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";

type SupplierStepProps = { back: string; suppliers: Supplier[]; typed: string; onPick: (name: string) => void };

const card = `flex w-full cursor-pointer items-center justify-between gap-4 bg-surface text-left text-base/6 hover:bg-surface-muted active:bg-line ${listCard}`;

export function SupplierStep({ back, suppliers, typed, onPick }: SupplierStepProps) {
  const bones = useBones();
  const { found, ...search } = useSearch(suppliers);
  const [name, setName] = useState(typed);
  const [error, setError] = useState<string>();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim()) return onPick(name);
    setError("Escribe el proveedor o carga sin proveedor.");
    event.currentTarget.querySelector("input")?.focus();
  }

  return (
    <InnerView
      title="¿A quién le compraste?"
      subtitle="Es opcional. Si ya lo tenías, cárgalo sin proveedor."
      back={back}
    >
      <SearchField
        {...search}
        label="Buscar proveedor"
        none="No hay ningún proveedor con ese nombre. Si es nuevo, escríbelo en «Otro proveedor»."
      />
      <form noValidate onSubmit={handleSubmit} className="flex grow flex-col">
        <div className="flex flex-col gap-7 pb-10 lg:max-w-100 lg:pb-0">
          <ul {...bones} className="flex flex-col gap-4 empty:hidden">
            {found.map((supplier) => (
              <li key={supplier.id}>
                <button type="button" onClick={() => onPick(supplier.name)} className={card}>
                  <span className="min-w-0 wrap-anywhere">
                    <span className="block font-semibold">{supplier.name}</span>
                    <span className="mt-3 block text-[15px]/5 text-content-muted">
                      {listed(supplier.materials.map((item, index) => (index ? lowerFirst(item.name) : item.name)))}
                    </span>
                  </span>
                  <span className="flex min-h-10 shrink-0 items-center rounded-sm border border-line-strong bg-surface px-3 text-[15px]/5 font-medium">
                    Elegir
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <TextField
            label="Otro proveedor"
            autoComplete="off"
            autoCapitalize="sentences"
            maxLength={120}
            value={name}
            error={error}
            onChange={(event) => {
              setName(event.target.value);
              setError(undefined);
            }}
          />
          <div className="hidden lg:block">
            <Button type="submit">Continuar</Button>
          </div>
          <Button variant="secondary" size="lg" onClick={() => onPick("")}>
            Cargar sin proveedor
          </Button>
        </div>
        <BottomBar>
          <Button type="submit">Continuar</Button>
        </BottomBar>
      </form>
    </InnerView>
  );
}
