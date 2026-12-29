import type { Material, Supplier } from "@bloque/api/types";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { InlineMessage } from "@/components/InlineMessage";
import { Summary } from "@/components/Summary";
import { TextField } from "@/components/TextField";
import { money, perMeasure, positiveNumber, quantity } from "@/lib/amounts";
import { listed, lowerFirst } from "@/lib/text";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import type { Errors } from "../../checkLoad";
import { entryCosts } from "../../entryCosts";
import type { Load } from "../../load";
import { measureOf } from "../../packaging";
import type { UsedRate } from "../../rates";
import { EntryFields } from "../EntryFields";

type EntryStepProps = {
  load: Load;
  rate: UsedRate | null;
  materials: Material[];
  suppliers: Supplier[];
  errors: Errors;
  problem: string | null;
  isSaving: boolean;
  back: string | (() => void);
  payment: ReactNode;
  onChange: (change: Partial<Load>, cleared: string) => void;
  onSave: () => void;
  onAddAnother: () => void;
  onReview: () => void;
};

export function EntryStep(props: EntryStepProps) {
  const { load, rate, materials, suppliers, errors, problem, isSaving, back, payment } = props;
  const { onChange, onSave, onAddAnother, onReview } = props;
  const { entry, lines, supplier, withoutSupplier, currency } = load;
  const asksSupplier = suppliers.length === 0 && lines.length === 0;
  const { unitCost, note, averagePrice, entered } = entryCosts(load, rate, materials, suppliers);
  const measure = measureOf(entry.packaging);
  const total = positiveNumber(entry.packages) * positiveNumber(entry.price);

  const summary = (
    <Summary
      rows={[
        { name: "Te sale a", value: unitCost > 0 ? perMeasure(unitCost, measure) : "—" },
        { name: "Entran al inventario", value: entered > 0 ? quantity(entered, measure) : "—" },
        { name: withoutSupplier ? "Valor" : "Pagas en total", value: total > 0 ? money(total, currency) : "—" },
      ]}
    />
  );
  const buttons = (
    <>
      <Button type="submit" loading={isSaving}>
        {isSaving ? "Guardando…" : lines.length > 0 ? "Revisar la carga" : "Guardar inventario"}
      </Button>
      <Button variant="secondary" size="lg" icon="plus" disabled={isSaving} onClick={onAddAnother}>
        Añadir otro insumo
      </Button>
    </>
  );
  const already = lines.length > 0 ? ` · Ya llevas ${listed(lines.map(({ name }) => lowerFirst(name)))}` : "";

  return (
    <InnerView
      title={asksSupplier ? "Cargar inventario" : withoutSupplier ? "¿Qué vas a cargar?" : "¿Qué te vendió?"}
      subtitle={
        asksSupplier
          ? "Si es solo un insumo, guárdalo aquí mismo."
          : `${withoutSupplier ? "Sin proveedor" : supplier}${already}`
      }
      back={back}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          (lines.length > 0 ? onReview : onSave)();
        }}
        className="flex grow flex-col lg:flex-row lg:flex-wrap lg:items-start lg:gap-x-12 lg:gap-y-8"
      >
        <div className="flex min-w-0 flex-col gap-7 pb-10 lg:max-w-100 lg:flex-[1_1_20rem] lg:pb-0">
          {asksSupplier && (
            <SupplierField load={load} error={errors.supplier} onChange={(change) => onChange(change, "supplier")} />
          )}
          <EntryFields
            load={load}
            materials={materials}
            errors={errors}
            note={note}
            averagePrice={averagePrice}
            payment={lines.length === 0 && payment}
            onChange={(change) => onChange({ entry: { ...entry, ...change } }, Object.keys(change).join())}
          />
          <div aria-live="polite" className="rounded-sm bg-surface-subtle px-4 py-6 lg:hidden">
            {summary}
          </div>
          {problem && <InlineMessage tone="error">{problem}</InlineMessage>}
        </div>
        <div className="hidden min-w-0 rounded-sm bg-surface-subtle px-6 py-8 lg:block lg:max-w-100 lg:flex-[1_1_17.5rem]">
          <div aria-live="polite">{summary}</div>
          <div className="mt-8 flex flex-col gap-4">{buttons}</div>
        </div>
        <BottomBar>{buttons}</BottomBar>
      </form>
    </InnerView>
  );
}

type SupplierFieldProps = { load: Load; error: string | undefined; onChange: (change: Partial<Load>) => void };

function SupplierField({ load: { supplier, withoutSupplier }, error, onChange }: SupplierFieldProps) {
  if (withoutSupplier) {
    return (
      <div className="flex items-center justify-between gap-4">
        <p className="text-lg/[26px]">
          <span className="block text-[15px]/5 font-medium">Proveedor</span>
          Sin proveedor
        </p>
        <Button variant="secondary" onClick={() => onChange({ withoutSupplier: false })}>
          Elegir proveedor
        </Button>
      </div>
    );
  }

  return (
    <div>
      <TextField
        label="Proveedor"
        autoComplete="off"
        autoCapitalize="sentences"
        maxLength={120}
        value={supplier}
        error={error}
        onChange={(event) => onChange({ supplier: event.target.value })}
      />
      <Button
        variant="secondary"
        className="mt-4 w-full"
        onClick={() => onChange({ withoutSupplier: true, supplier: "" })}
      >
        Registrar sin proveedor
      </Button>
    </div>
  );
}
