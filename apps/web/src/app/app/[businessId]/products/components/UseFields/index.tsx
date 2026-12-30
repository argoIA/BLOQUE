import type { Material } from "@bloque/api/types";
import { useId, useRef } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/Button";
import { DecimalField } from "@/components/DecimalField";
import { IconButton } from "@/components/IconButton";
import { SelectField } from "@/components/SelectField";
import { newUse, type Unit, type Use, withMaterial } from "../../product";

type UseFieldsProps = {
  uses: Use[];
  materials: Material[];
  errors: Partial<Record<string, string>>;
  onChange: (uses: Use[], ...cleared: string[]) => void;
};

const weights = [
  { value: "g", name: "gramos" },
  { value: "kg", name: "kilos" },
];
const units = [{ value: "unit", name: "unidades" }];
const visibleLabel = "mb-2 block text-[15px]/5 font-medium";

export function UseFields({ uses, materials, errors, onChange }: UseFieldsProps) {
  const hintId = useId();
  const box = useRef<HTMLFieldSetElement>(null);
  const isOnly = uses.length === 1;

  const replace = (use: Use, ...cleared: string[]) =>
    onChange(
      uses.map((item) => (item.key === use.key ? use : item)),
      ...cleared,
    );

  function moveTo(next: Use[], index: number) {
    flushSync(() => onChange(next));
    box.current?.querySelectorAll<HTMLElement>("[data-material] select")[index]?.focus();
  }

  return (
    <fieldset ref={box} aria-describedby={hintId} className="min-w-0">
      <legend className="sr-only">Insumos del producto</legend>
      <div className="flex flex-col gap-9">
        {uses.map((use, index) => {
          const { key, materialId, amount, unit } = use;
          const chosen = materials.find(({ id }) => id === materialId);
          const free = materials.filter(({ id }) => id === materialId || !uses.some((other) => other.materialId === id));
          const position = isOnly ? "" : ` ${index + 1}`;

          return (
            <div key={key}>
              <span aria-hidden className={visibleLabel}>
                Insumo{position}
              </span>
              <div className="flex gap-2">
                <div data-material className="min-w-0 flex-1">
                  <SelectField
                    label={`Insumo${position}`}
                    hideLabel
                    placeholder="Elige un insumo"
                    options={free.map(({ id, name }) => ({ value: id, name }))}
                    value={chosen?.id ?? ""}
                    error={errors[`material:${key}`]}
                    onChange={(event) => {
                      const material = materials.find(({ id }) => id === event.target.value);
                      if (material) replace(withMaterial(use, material), `material:${key}`, `amount:${key}`);
                    }}
                  />
                </div>
                {!isOnly && (
                  <IconButton
                    label={`Quitar insumo${position}`}
                    icon="close"
                    onClick={() => moveTo(uses.toSpliced(index, 1), Math.max(index - 1, 0))}
                    className="mt-1.5 text-content-muted"
                  />
                )}
              </div>
              <span aria-hidden className={`${visibleLabel} mt-7`}>
                Cantidad que necesitas
              </span>
              <div className="grid grid-cols-2 gap-2">
                <DecimalField
                  label={`Cantidad que necesitas${isOnly ? "" : `, insumo${position}`}`}
                  hideLabel
                  value={amount}
                  error={errors[`amount:${key}`]}
                  onChange={(event) => replace({ ...use, amount: event.target.value }, `amount:${key}`)}
                />
                <SelectField
                  label={`Medida${isOnly ? "" : ` del insumo${position}`}`}
                  hideLabel
                  options={chosen?.measure === "unit" ? units : weights}
                  value={unit}
                  onChange={(event) => replace({ ...use, unit: event.target.value as Unit }, `amount:${key}`)}
                />
              </div>
            </div>
          );
        })}
      </div>
      <p id={hintId} className="mt-2 text-sm/5 text-content-muted">
        Incluye lo que siempre se pierde, como la cáscara.
      </p>
      {uses.length < materials.length && (
        <Button
          variant="secondary"
          icon="plus"
          onClick={() => moveTo([...uses, newUse()], uses.length)}
          className="mt-4 w-full"
        >
          Añadir otro insumo
        </Button>
      )}
    </fieldset>
  );
}
