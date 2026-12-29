import type { Material, Packaging } from "@bloque/api/types";
import type { ReactNode } from "react";
import { Button } from "@/components/Button";
import { DecimalField } from "@/components/DecimalField";
import { OptionGroup, type Option } from "@/components/OptionGroup";
import { PriceChange } from "@/components/PriceChange";
import { TextField } from "@/components/TextField";
import { money, perMeasure, signs, spokenCurrency, typedMoney, typedNumber } from "@/lib/amounts";
import type { Errors } from "../../checkLoad";
import type { Line, Load } from "../../load";
import { measureOf, measureWord, packagings } from "../../packaging";
import type { PriceNote } from "../../priceNote";
import { SimilarNames } from "../SimilarNames";

type EntryFieldsProps = {
  load: Load;
  materials: Material[];
  errors: Errors;
  note: PriceNote | null;
  averagePrice: { unitCost: number; price: number } | null;
  payment: ReactNode;
  onChange: (change: Partial<Line>) => void;
};

const options: Option<Packaging>[] = (["sack", "box", "loose", "pack"] as const).map((value) => ({
  value,
  label: packagings[value].choice,
}));

export function EntryFields(props: EntryFieldsProps) {
  const { load, materials, errors, note, averagePrice, payment, onChange } = props;
  const { entry, currency, withoutSupplier } = load;
  const words = packagings[entry.packaging];
  const measure = measureOf(entry.packaging);
  const isLoose = entry.packaging === "loose";

  return (
    <>
      <TextField
        label="Nombre del insumo"
        name="name"
        autoComplete="off"
        autoCapitalize="sentences"
        maxLength={120}
        value={entry.name}
        error={errors.name}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <SimilarNames
        name={entry.name}
        materials={materials}
        onUse={({ name, packaging, content }) =>
          onChange({ name, packaging, content: packaging === "loose" ? "" : typedNumber(content) })
        }
      />
      <OptionGroup
        legend="¿Cómo viene?"
        layout="pairs"
        options={options}
        value={entry.packaging}
        onChange={(packaging) => onChange({ packaging })}
      />
      {payment}
      <div>
        <div className={isLoose ? "" : "grid grid-cols-2 gap-3"}>
          {!isLoose && (
            <DecimalField
              label={`${measureWord(measure)} por ${words.one}`}
              value={entry.content}
              error={errors.content}
              onChange={(event) => onChange({ content: event.target.value })}
            />
          )}
          <DecimalField
            label={`Precio por ${words.one}`}
            sign={signs[currency]}
            unit={spokenCurrency[currency]}
            value={entry.price}
            error={errors.price}
            onChange={(event) => onChange({ price: event.target.value })}
          />
        </div>
        <div aria-live="polite" className="mt-2 empty:hidden">
          {note && <PriceChange tone={note.tone}>{note.text}</PriceChange>}
        </div>
      </div>
      {averagePrice && (
        <div className="rounded-sm bg-surface-subtle p-5 text-[15px]/[22px]">
          <p>Te cuesta {perMeasure(averagePrice.unitCost, measure)} en promedio.</p>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => onChange({ price: typedMoney(averagePrice.price) })}
          >
            {`Usar ${money(averagePrice.price, currency)} por ${words.one}`}
          </Button>
        </div>
      )}
      <DecimalField
        label={`${words.howMany} ${withoutSupplier ? "son" : "llegaron"}?`}
        value={entry.packages}
        error={errors.packages}
        onChange={(event) => onChange({ packages: event.target.value })}
      />
    </>
  );
}
